export type Patient = {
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

export type ClusterSummary = {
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

export type CorrelationPair = {
    variable_1: string;
    variable_2: string;
    correlacion_spearman: number;
    abs_correlacion: number;
};

export type KpiMetric = {
    indicador: string;
    valor: number;
};
