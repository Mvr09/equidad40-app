import Papa from "papaparse";
import type { ClusterSummary, CorrelationPair, KpiMetric, Patient } from "../types";

async function getJson<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Error HTTP ${response.status} llamando a ${url}`);
    }

    return response.json() as Promise<T>;
}

export function fetchPatients(): Promise<Patient[]> {
    return getJson<Patient[]>("/api/patients");
}

export function fetchPatient(id: string): Promise<Patient> {
    return getJson<Patient>(`/api/patients/${encodeURIComponent(id)}`);
}

export function fetchSimilarPatients(id: string): Promise<Patient[]> {
    return getJson<Patient[]>(`/api/patients/${encodeURIComponent(id)}/similar`);
}

export function fetchClusters(): Promise<ClusterSummary[]> {
    return getJson<ClusterSummary[]>("/api/clusters");
}

export function fetchCorrelations(): Promise<CorrelationPair[]> {
    return getJson<CorrelationPair[]>("/api/correlations");
}

async function getText(url: string): Promise<string> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Error HTTP ${response.status} llamando a ${url}`);
    }

    return response.text();
}

function toNumber(value: unknown): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function toBoolean(value: unknown): boolean {
    return String(value).toLowerCase() === "true";
}

function toText(value: unknown): string {
    return String(value ?? "");
}

function parseCsvRows<T extends Record<string, unknown>>(csv: string): T[] {
    const result = Papa.parse<T>(csv, {
        header: true,
        skipEmptyLines: true
    });

    if (result.errors.length > 0) {
        throw new Error(result.errors[0]?.message ?? "Error parseando CSV");
    }

    return result.data;
}

export async function fetchDescriptivePatients(): Promise<Patient[]> {
    const csv = await getText("/data/equidad40_app_final_descriptivo.csv");
    const rows = parseCsvRows<Record<string, unknown>>(csv);

    return rows.map((row) => ({
        paciente_id: toText(row.paciente_id),
        edad: toNumber(row.edad),
        sexo: toText(row.sexo),
        territorio: toText(row.territorio),
        centro: toText(row.centro),
        ruralidad: toText(row.ruralidad),
        nivel_educativo: toText(row.nivel_educativo),
        vulnerabilidad_social: toNumber(row.vulnerabilidad_social),
        banda_vulnerabilidad: toText(row.banda_vulnerabilidad),
        distancia_hospital_km: toNumber(row.distancia_hospital_km),
        banda_distancia: toText(row.banda_distancia),
        tiempo_desplazamiento_min: toNumber(row.tiempo_desplazamiento_min),
        transporte_propio: toText(row.transporte_propio),
        cuidador_disponible: toText(row.cuidador_disponible),
        barrera_idiomatica: toText(row.barrera_idiomatica),
        n_barreras_acceso: toNumber(row.n_barreras_acceso),
        ic: toNumber(row.ic),
        banda_ic: toText(row.banda_ic),
        ibe: toNumber(row.ibe),
        ie: toNumber(row.ie),
        is: toNumber(row.is),
        ietp_base_sin_delta: toNumber(row.ietp_base_sin_delta),
        delta_equidad: toNumber(row.delta_equidad),
        ietp: toNumber(row.ietp),
        banda_ietp_descriptiva: toText(row.banda_ietp_descriptiva),
        ruta_base_sin_delta: toText(row.ruta_base_sin_delta),
        ruta_recomendada: toText(row.ruta_recomendada),
        cambio_ruta_por_equidad: toBoolean(row.cambio_ruta_por_equidad),
        rank_base_sin_delta: toNumber(row.rank_base_sin_delta),
        rank_ietp: toNumber(row.rank_ietp),
        rank_shift_equidad: toNumber(row.rank_shift_equidad),
        motivos_delta_equidad: toText(row.motivos_delta_equidad),
        prioridad_relativa_mvp: toText(row.prioridad_relativa_mvp),
        flag_barrera_transporte: toBoolean(row.flag_barrera_transporte),
        flag_barrera_cuidador: toBoolean(row.flag_barrera_cuidador),
        flag_barrera_idioma: toBoolean(row.flag_barrera_idioma),
        flag_barrera_ruralidad: toBoolean(row.flag_barrera_ruralidad),
        flag_desplazamiento_largo: toBoolean(row.flag_desplazamiento_largo),
        flag_vulnerabilidad_alta: toBoolean(row.flag_vulnerabilidad_alta),
        flag_vulnerabilidad_muy_alta: toBoolean(row.flag_vulnerabilidad_muy_alta),
        cohorte_top_revision: toBoolean(row.cohorte_top_revision),
        cohorte_cambio_por_equidad: toBoolean(row.cohorte_cambio_por_equidad),
        cohorte_subida_ranking_equidad: toBoolean(row.cohorte_subida_ranking_equidad),
        cohorte_ic_alto_sin_ruta_prioritaria: toBoolean(row.cohorte_ic_alto_sin_ruta_prioritaria),
        cohorte_barreras_baja_prioridad: toBoolean(row.cohorte_barreras_baja_prioridad),
        cohorte_carga_social_alta: toBoolean(row.cohorte_carga_social_alta),
        accion_descriptiva: toText(row.accion_descriptiva),
        prioridad_accion_descriptiva: toNumber(row.prioridad_accion_descriptiva),
        explicacion_descriptiva: toText(row.explicacion_descriptiva),
        cluster_perfil: toNumber(row.cluster_perfil),
        cluster_label_descriptivo: toText(row.cluster_label_descriptivo),
        pca_x: toNumber(row.pca_x),
        pca_y: toNumber(row.pca_y),
        pacientes_similares_top5: toText(row.pacientes_similares_top5),
        distancias_similares_top5: toText(row.distancias_similares_top5),
        outlier_perfil: toBoolean(row.outlier_perfil),
        outlier_score: toNumber(row.outlier_score)
    }));
}

export async function fetchKpis(): Promise<KpiMetric[]> {
    const csv = await getText("/data/kpis_app.csv");
    const rows = parseCsvRows<Record<string, unknown>>(csv);

    return rows.map((row) => ({
        indicador: toText(row.indicador),
        valor: toNumber(row.valor)
    }));
}
