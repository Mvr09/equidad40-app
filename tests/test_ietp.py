import pandas as pd

from src.ietp import calculate_ietp, find_similar_patients


def test_ietp_outputs_expected_columns():
    df = pd.DataFrame(
        [
            {
                "paciente_id": "P1",
                "gravedad": 90,
                "progresion": 80,
                "hospitalizaciones_12m": 2,
                "demora_dias": 120,
                "biomarcadores": 85,
                "adherencia": 75,
                "coste_estimado": 60,
                "visitas_previstas": 50,
                "vulnerabilidad_social": 80,
                "ruralidad": 85,
                "distancia_km": 75,
            }
        ]
    )

    scored = calculate_ietp(df)

    assert {"IC", "IBE", "IE", "IS", "corrector_equidad", "IETP", "ruta_recomendada"} <= set(scored.columns)
    assert 0 <= scored.loc[0, "IETP"] <= 100
    assert scored.loc[0, "corrector_equidad"] == 10


def test_cost_is_not_excluding_by_itself():
    base = {
        "gravedad": 95,
        "progresion": 90,
        "hospitalizaciones_12m": 3,
        "demora_dias": 120,
        "biomarcadores": 90,
        "adherencia": 80,
        "vulnerabilidad_social": 20,
        "ruralidad": 10,
        "distancia_km": 10,
        "visitas_previstas": 40,
    }
    df = pd.DataFrame([{**base, "coste_estimado": 100}])

    scored = calculate_ietp(df)

    assert scored.loc[0, "IETP"] >= 60


def test_similar_patients_detects_cross_locality_shared_symptoms():
    df = calculate_ietp(
        pd.DataFrame(
            [
                {"paciente_id": "P1", "localidad": "A", "sintomas": "disnea,tos,fatiga"},
                {"paciente_id": "P2", "localidad": "B", "sintomas": "tos,fatiga,dolor"},
                {"paciente_id": "P3", "localidad": "A", "sintomas": "tos,fatiga"},
            ]
        )
    )

    pairs = find_similar_patients(df, min_shared_symptoms=2)

    assert len(pairs) >= 1
    assert pairs.loc[0, "paciente_a"] == "P1"
    assert pairs.loc[0, "paciente_b"] == "P2"
