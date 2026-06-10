from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

import numpy as np
import pandas as pd


WEIGHTS = {
    "IC": 0.40,
    "IBE": 0.30,
    "IE": 0.10,
    "IS": 0.20,
}


@dataclass(frozen=True)
class RouteThresholds:
    alta: float = 75.0
    preferente: float = 60.0
    seguimiento: float = 40.0


def clip_score(value: pd.Series | float | int, lower: float = 0, upper: float = 100):
    return np.clip(value, lower, upper)


def _series(df: pd.DataFrame, name: str, default: float = 0) -> pd.Series:
    if name in df.columns:
        return pd.to_numeric(df[name], errors="coerce").fillna(default)
    return pd.Series(default, index=df.index, dtype="float64")


def _bool_series(df: pd.DataFrame, name: str) -> pd.Series:
    if name not in df.columns:
        return pd.Series(False, index=df.index)
    values = df[name]
    if values.dtype == bool:
        return values.fillna(False)
    normalized = values.astype(str).str.strip().str.lower()
    return normalized.isin({"1", "true", "si", "sí", "yes", "y", "alto", "alta"})


def calculate_subindices(df: pd.DataFrame) -> pd.DataFrame:
    """Calculate IET-P subindices from available normalized patient columns."""
    out = df.copy()

    severity = _series(out, "gravedad", 50)
    progression = _series(out, "progresion", 50)
    hospitalizations = _series(out, "hospitalizaciones_12m", 0)
    delay = _series(out, "demora_dias", 0)
    biomarkers = _series(out, "biomarcadores", 50)
    adherence = _series(out, "adherencia", 70)
    benefit = _series(out, "beneficio_esperado", np.nan)
    cost = _series(out, "coste_estimado", 50)
    visits = _series(out, "visitas_previstas", 50)
    vulnerability = _series(out, "vulnerabilidad_social", 0)
    rurality = _series(out, "ruralidad", 0)
    distance = _series(out, "distancia_km", 0)

    out["IC"] = clip_score(
        severity * 0.45
        + progression * 0.30
        + clip_score(hospitalizations * 12, 0, 100) * 0.15
        + clip_score(delay / 1.8, 0, 100) * 0.10
    )

    computed_benefit = biomarkers * 0.55 + adherence * 0.25 + severity * 0.20
    out["IBE"] = clip_score(benefit.fillna(computed_benefit))

    # Cost cannot exclude a patient by itself. IE is only a light sustainability signal.
    out["IE"] = clip_score(100 - cost * 0.45 - visits * 0.20)

    out["IS"] = clip_score(
        vulnerability * 0.45
        + rurality * 0.25
        + clip_score(distance * 1.4, 0, 100) * 0.20
        + clip_score(delay / 2.2, 0, 100) * 0.10
    )

    high_vulnerability = (vulnerability >= 70) | (rurality >= 70) | (distance >= 60)
    no_follow_up = _bool_series(out, "sin_seguimiento")
    out["corrector_equidad"] = np.where(high_vulnerability | no_follow_up, 10, 0)

    return out


def calculate_ietp(df: pd.DataFrame, thresholds: RouteThresholds | None = None) -> pd.DataFrame:
    thresholds = thresholds or RouteThresholds()
    out = calculate_subindices(df)
    weighted = sum(out[key] * weight for key, weight in WEIGHTS.items())
    out["IETP"] = clip_score(weighted + out["corrector_equidad"])
    out["ruta_recomendada"] = np.select(
        [
            out["IETP"] >= thresholds.alta,
            out["IETP"] >= thresholds.preferente,
            out["IETP"] >= thresholds.seguimiento,
        ],
        [
            "Comite prioritario",
            "Valoracion preferente",
            "Seguimiento estrecho",
        ],
        default="Ruta habitual",
    )
    return out


def explain_patient(row: pd.Series) -> pd.DataFrame:
    values = []
    for key, weight in WEIGHTS.items():
        score = float(row.get(key, 0))
        values.append(
            {
                "factor": key,
                "subindice": score,
                "peso": weight,
                "contribucion": score * weight,
            }
        )
    values.append(
        {
            "factor": "Corrector equidad",
            "subindice": float(row.get("corrector_equidad", 0)),
            "peso": 1.0,
            "contribucion": float(row.get("corrector_equidad", 0)),
        }
    )
    return pd.DataFrame(values)


def normalize_symptoms(value: object) -> set[str]:
    if pd.isna(value):
        return set()
    parts = str(value).replace(";", ",").replace("|", ",").lower().split(",")
    return {part.strip() for part in parts if part.strip()}


def find_similar_patients(
    df: pd.DataFrame,
    min_shared_symptoms: int = 2,
    max_pairs: int = 100,
    locality_columns: Iterable[str] = ("localidad", "provincia", "comunidad"),
) -> pd.DataFrame:
    """Find cross-territory patient pairs with overlapping symptoms."""
    if "sintomas" not in df.columns or len(df) < 2:
        return pd.DataFrame()

    id_col = "paciente_id" if "paciente_id" in df.columns else None
    locality_col = next((col for col in locality_columns if col in df.columns), None)
    if locality_col is None:
        return pd.DataFrame()

    records = df.reset_index(drop=True).copy()
    records["_symptom_set"] = records["sintomas"].map(normalize_symptoms)
    pairs = []

    for left_idx in range(len(records)):
        left = records.iloc[left_idx]
        for right_idx in range(left_idx + 1, len(records)):
            right = records.iloc[right_idx]
            if str(left.get(locality_col, "")) == str(right.get(locality_col, "")):
                continue
            shared = left["_symptom_set"] & right["_symptom_set"]
            if len(shared) < min_shared_symptoms:
                continue
            union = left["_symptom_set"] | right["_symptom_set"]
            symptom_similarity = len(shared) / len(union) if union else 0
            ietp_gap = abs(float(left.get("IETP", 0)) - float(right.get("IETP", 0)))
            pairs.append(
                {
                    "paciente_a": left.get(id_col, left_idx + 1) if id_col else left_idx + 1,
                    "territorio_a": left.get(locality_col),
                    "IETP_a": round(float(left.get("IETP", 0)), 1),
                    "paciente_b": right.get(id_col, right_idx + 1) if id_col else right_idx + 1,
                    "territorio_b": right.get(locality_col),
                    "IETP_b": round(float(right.get("IETP", 0)), 1),
                    "sintomas_compartidos": ", ".join(sorted(shared)),
                    "n_sintomas_compartidos": len(shared),
                    "similitud_sintomas": round(symptom_similarity, 2),
                    "diferencia_IETP": round(ietp_gap, 1),
                }
            )

    if not pairs:
        return pd.DataFrame()
    return (
        pd.DataFrame(pairs)
        .sort_values(["n_sintomas_compartidos", "diferencia_IETP"], ascending=[False, False])
        .head(max_pairs)
        .reset_index(drop=True)
    )
