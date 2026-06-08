import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";

export type PatientServer = {
    paciente_id: string;

    edad: number;
    sexo: string;
    territorio: string;
    centro: string;
    ruralidad: string;
    nivel_educativo: string;

    vulnerabilidad_social: number;
    banda_vulnerabilidad: string;
    distancia_hospital_km: number;
    banda_distancia: string;
    tiempo_desplazamiento_min: number;

    transporte_propio: string;
    cuidador_disponible: string;
    barrera_idiomatica: string;
    n_barreras_acceso: number;

    ic: number;
    banda_ic: string;
    ibe: number;
    ie: number;
    is: number;

    ietp_base_sin_delta: number;
    delta_equidad: number;
    ietp: number;
    banda_ietp_descriptiva: string;

    ruta_base_sin_delta: string;
    ruta_recomendada: string;
    cambio_ruta_por_equidad: boolean;

    rank_base_sin_delta: number;
    rank_ietp: number;
    rank_shift_equidad: number;

    motivos_delta_equidad: string;
    prioridad_relativa_mvp: string;

    flag_barrera_transporte: boolean;
    flag_barrera_cuidador: boolean;
    flag_barrera_idioma: boolean;
    flag_barrera_ruralidad: boolean;
    flag_desplazamiento_largo: boolean;
    flag_vulnerabilidad_alta: boolean;
    flag_vulnerabilidad_muy_alta: boolean;

    cohorte_top_revision: boolean;
    cohorte_cambio_por_equidad: boolean;
    cohorte_subida_ranking_equidad: boolean;
    cohorte_ic_alto_sin_ruta_prioritaria: boolean;
    cohorte_barreras_baja_prioridad: boolean;
    cohorte_carga_social_alta: boolean;

    accion_descriptiva: string;
    prioridad_accion_descriptiva: number;
    explicacion_descriptiva: string;

    cluster_perfil: number;
    cluster_label_descriptivo: string;
    pca_x: number;
    pca_y: number;
    pacientes_similares_top5: string;
    distancias_similares_top5: string;

    outlier_perfil: boolean;
    outlier_score: number;
};

export type ClusterSummaryServer = {
    cluster_perfil: number;
    n_pacientes: number;
    edad_media: number;
    ietp_medio: number;
    ic_medio: number;
    ibe_medio: number;
    is_medio: number;
    vulnerabilidad_media: number;
    distancia_media_km: number;
    barreras_media: number;
    delta_medio: number;
    pct_top_revision: number;
    pct_cambio_equidad: number;
    pct_rural: number;
};

export type CorrelationServer = {
    variable_1: string;
    variable_2: string;
    correlacion_spearman: number;
    abs_correlacion: number;
};

type CsvRecord = Record<string, string>;

const DATA_DIR = path.resolve(process.cwd(), "public", "data");

function readCsvFile(filename: string): CsvRecord[] {
    const filePath = path.join(DATA_DIR, filename);

    if (!fs.existsSync(filePath)) {
        throw new Error(`No existe el archivo de datos: ${filePath}`);
    }

    const csvText = fs.readFileSync(filePath, "utf8");

    const parsed = Papa.parse<CsvRecord>(csvText, {
        header: true,
        skipEmptyLines: true
    });

    if (parsed.errors.length > 0) {
        console.warn(`Advertencias leyendo ${filename}:`, parsed.errors.slice(0, 3));
    }

    return parsed.data;
}

function toNumber(value: unknown): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
}

function toBoolean(value: unknown): boolean {
    const normalized = String(value ?? "").trim().toLowerCase();
    return ["true", "1", "si", "sí", "yes"].includes(normalized);
}

function toStringValue(value: unknown): string {
    return String(value ?? "");
}

export function getPatients(): PatientServer[] {
    return readCsvFile("equidad40_app_enriched.csv").map((r): PatientServer => ({
        paciente_id: toStringValue(r.paciente_id),

        edad: toNumber(r.edad),
        sexo: toStringValue(r.sexo),
        territorio: toStringValue(r.territorio),
        centro: toStringValue(r.centro),
        ruralidad: toStringValue(r.ruralidad),
        nivel_educativo: toStringValue(r.nivel_educativo),

        vulnerabilidad_social: toNumber(r.vulnerabilidad_social),
        banda_vulnerabilidad: toStringValue(r.banda_vulnerabilidad),
        distancia_hospital_km: toNumber(r.distancia_hospital_km),
        banda_distancia: toStringValue(r.banda_distancia),
        tiempo_desplazamiento_min: toNumber(r.tiempo_desplazamiento_min),

        transporte_propio: toStringValue(r.transporte_propio),
        cuidador_disponible: toStringValue(r.cuidador_disponible),
        barrera_idiomatica: toStringValue(r.barrera_idiomatica),
        n_barreras_acceso: toNumber(r.n_barreras_acceso),

        ic: toNumber(r.ic),
        banda_ic: toStringValue(r.banda_ic),
        ibe: toNumber(r.ibe),
        ie: toNumber(r.ie),
        is: toNumber(r.is),

        ietp_base_sin_delta: toNumber(r.ietp_base_sin_delta),
        delta_equidad: toNumber(r.delta_equidad),
        ietp: toNumber(r.ietp),
        banda_ietp_descriptiva: toStringValue(r.banda_ietp_descriptiva),

        ruta_base_sin_delta: toStringValue(r.ruta_base_sin_delta),
        ruta_recomendada: toStringValue(r.ruta_recomendada),
        cambio_ruta_por_equidad: toBoolean(r.cambio_ruta_por_equidad),

        rank_base_sin_delta: toNumber(r.rank_base_sin_delta),
        rank_ietp: toNumber(r.rank_ietp),
        rank_shift_equidad: toNumber(r.rank_shift_equidad),

        motivos_delta_equidad: toStringValue(r.motivos_delta_equidad),
        prioridad_relativa_mvp: toStringValue(r.prioridad_relativa_mvp),

        flag_barrera_transporte: toBoolean(r.flag_barrera_transporte),
        flag_barrera_cuidador: toBoolean(r.flag_barrera_cuidador),
        flag_barrera_idioma: toBoolean(r.flag_barrera_idioma),
        flag_barrera_ruralidad: toBoolean(r.flag_barrera_ruralidad),
        flag_desplazamiento_largo: toBoolean(r.flag_desplazamiento_largo),
        flag_vulnerabilidad_alta: toBoolean(r.flag_vulnerabilidad_alta),
        flag_vulnerabilidad_muy_alta: toBoolean(r.flag_vulnerabilidad_muy_alta),

        cohorte_top_revision: toBoolean(r.cohorte_top_revision),
        cohorte_cambio_por_equidad: toBoolean(r.cohorte_cambio_por_equidad),
        cohorte_subida_ranking_equidad: toBoolean(r.cohorte_subida_ranking_equidad),
        cohorte_ic_alto_sin_ruta_prioritaria: toBoolean(r.cohorte_ic_alto_sin_ruta_prioritaria),
        cohorte_barreras_baja_prioridad: toBoolean(r.cohorte_barreras_baja_prioridad),
        cohorte_carga_social_alta: toBoolean(r.cohorte_carga_social_alta),

        accion_descriptiva: toStringValue(r.accion_descriptiva),
        prioridad_accion_descriptiva: toNumber(r.prioridad_accion_descriptiva),
        explicacion_descriptiva: toStringValue(r.explicacion_descriptiva),

        cluster_perfil: toNumber(r.cluster_perfil),
        cluster_label_descriptivo: toStringValue(r.cluster_label_descriptivo),
        pca_x: toNumber(r.pca_x),
        pca_y: toNumber(r.pca_y),
        pacientes_similares_top5: toStringValue(r.pacientes_similares_top5),
        distancias_similares_top5: toStringValue(r.distancias_similares_top5),

        outlier_perfil: toBoolean(r.outlier_perfil),
        outlier_score: toNumber(r.outlier_score)
    }));
}

export function getClusterSummary(): ClusterSummaryServer[] {
    return readCsvFile("cluster_summary.csv").map((r): ClusterSummaryServer => ({
        cluster_perfil: toNumber(r.cluster_perfil),
        n_pacientes: toNumber(r.n_pacientes),
        edad_media: toNumber(r.edad_media),
        ietp_medio: toNumber(r.ietp_medio),
        ic_medio: toNumber(r.ic_medio),
        ibe_medio: toNumber(r.ibe_medio),
        is_medio: toNumber(r.is_medio),
        vulnerabilidad_media: toNumber(r.vulnerabilidad_media),
        distancia_media_km: toNumber(r.distancia_media_km),
        barreras_media: toNumber(r.barreras_media),
        delta_medio: toNumber(r.delta_medio),
        pct_top_revision: toNumber(r.pct_top_revision),
        pct_cambio_equidad: toNumber(r.pct_cambio_equidad),
        pct_rural: toNumber(r.pct_rural)
    }));
}

export function getCorrelations(): CorrelationServer[] {
    return readCsvFile("correlaciones_descriptivas.csv").map((r): CorrelationServer => ({
        variable_1: toStringValue(r.variable_1),
        variable_2: toStringValue(r.variable_2),
        correlacion_spearman: toNumber(r.correlacion_spearman),
        abs_correlacion: toNumber(r.abs_correlacion)
    }));
}