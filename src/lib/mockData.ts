import type { Patient } from "../types";

export interface Medication {
    nombre: string;
    dosis: string;
    frecuencia: string;
}

export type OrganId =
    | "heart" | "lungs" | "brain" | "thyroid"
    | "liver" | "pancreas" | "kidneys" | "bones"
    | "knees" | "legs" | "stomach" | "spine";

export interface MedicalCondition {
    nombre: string;
    cie10: string;
    desde: string;
    estado: "activo" | "controlado" | "resuelto";
    descripcion: string;
    medicacion: Medication[];
    observaciones: string;
    proxima_revision: string;
    especialista: string;
    organos: OrganId[];
}

export interface Appointment {
    fecha: string;
    tipo: string;
    medico: string;
    especialidad: string;
    resultado: string;
    estado: "completada" | "pendiente" | "cancelada";
    condicion?: string;   // condición del historial médico relacionada
}

// ─── Catálogo de condiciones ────────────────────────────────────────────────

const CONDICIONES: Array<Omit<MedicalCondition, "desde" | "estado">> = [
    {
        nombre: "Hipertensión arterial",
        cie10: "I10",
        descripcion: "Presión arterial sistémica elevada de forma persistente (≥ 140/90 mmHg). Factor de riesgo cardiovascular mayor que requiere control continuo.",
        medicacion: [
            { nombre: "Enalapril", dosis: "10 mg", frecuencia: "1 comprimido/24h en ayunas" },
            { nombre: "AAS", dosis: "100 mg", frecuencia: "1 comprimido/24h con comida" }
        ],
        observaciones: "Buen control tensional en últimas revisiones. Registrar TA en domicilio 2×/semana. Dieta hiposódica estricta (<5 g sal/día). Evitar AINEs sin consulta.",
        proxima_revision: "3 meses",
        especialista: "Dra. Carmen Vidal — Cardiología",
        organos: ["heart"]
    },
    {
        nombre: "Diabetes mellitus tipo 2",
        cie10: "E11",
        descripcion: "Trastorno metabólico crónico caracterizado por hiperglucemia persistente debida a resistencia insulínica y déficit secretor relativo.",
        medicacion: [
            { nombre: "Metformina", dosis: "850 mg", frecuencia: "1 comprimido/12h con comida" },
            { nombre: "Empagliflozina", dosis: "10 mg", frecuencia: "1 comprimido/24h con desayuno" }
        ],
        observaciones: "HbA1c en último control: 7,2%. Automonitorización glucémica 2×/día. Revisión podológica anual. Cribado nefropatía y retinopatía en curso.",
        proxima_revision: "6 semanas",
        especialista: "Dra. María Fuentes — Endocrinología",
        organos: ["pancreas"]
    },
    {
        nombre: "Dislipemia mixta",
        cie10: "E78.4",
        descripcion: "Elevación combinada de colesterol LDL (> 130 mg/dL) y triglicéridos (> 150 mg/dL). Riesgo aterogénico elevado.",
        medicacion: [
            { nombre: "Atorvastatina", dosis: "40 mg", frecuencia: "1 comprimido/24h por la noche" },
            { nombre: "Fenofibrato", dosis: "145 mg", frecuencia: "1 comprimido/24h con comida" }
        ],
        observaciones: "LDL objetivo < 70 mg/dL en este perfil de riesgo. Dieta mediterránea reforzada. Control analítico a las 8 semanas del inicio o cambio de dosis.",
        proxima_revision: "2 meses",
        especialista: "Dr. Ramón Pérez — Medicina Interna",
        organos: ["heart"]
    },
    {
        nombre: "EPOC grado II (GOLD)",
        cie10: "J44.1",
        descripcion: "Enfermedad pulmonar obstructiva crónica moderada. FEV1 50-80% del predicho. Disnea de esfuerzo moderado, tos crónica productiva matutina.",
        medicacion: [
            { nombre: "Tiotropio", dosis: "18 mcg", frecuencia: "1 inhalación/24h (Handihaler)" },
            { nombre: "Salmeterol/Fluticasona", dosis: "50/500 mcg", frecuencia: "1 inhalación/12h (Accuhaler)" },
            { nombre: "Salbutamol", dosis: "100 mcg", frecuencia: "Rescate: 1-2 inhalaciones a demanda" }
        ],
        observaciones: "Exfumador desde 2018 (40 paq/año). Vacunación antigripal y antineumocócica al día. Espirometría de control anual. Derivar a rehabilitación respiratoria.",
        proxima_revision: "4 meses",
        especialista: "Dr. Andrés Soler — Neumología",
        organos: ["lungs"]
    },
    {
        nombre: "Gonartrosis bilateral",
        cie10: "M17.1",
        descripcion: "Degeneración articular progresiva de ambas rodillas. Grado III en Kellgren-Lawrence. Dolor mecánico, crepitación y limitación funcional para la marcha.",
        medicacion: [
            { nombre: "Paracetamol", dosis: "1 g", frecuencia: "1 comprimido/8h (máx. 4 g/día)" },
            { nombre: "Condroitín sulfato", dosis: "800 mg", frecuencia: "1 comprimido/24h con comida" }
        ],
        observaciones: "Fisioterapia 2×/semana (fortalecimiento cuádriceps). Valoración por Traumatología para cirugía protésica diferida. Evitar caminatas > 2 km. Bajar peso objetivo -8 kg.",
        proxima_revision: "3 meses",
        especialista: "Dra. Beatriz Ortiz — Reumatología",
        organos: ["knees"]
    },
    {
        nombre: "Insuficiencia venosa crónica C3",
        cie10: "I87.2",
        descripcion: "Hipertensión venosa crónica con edema bilateral de extremidades inferiores. Clasificación CEAP C3. Sin úlceras activas.",
        medicacion: [
            { nombre: "Diosmina/Hesperidina", dosis: "500 mg", frecuencia: "2 comprimidos/24h con comida" }
        ],
        observaciones: "Medias de compresión clase II prescritas. Elevar extremidades 20 min/3×/día. Deambulación diaria 30 min. Vigilar aparición de cambios cutáneos o úlceras.",
        proxima_revision: "6 meses",
        especialista: "Dr. Luis Casas — Medicina de Familia",
        organos: ["legs"]
    },
    {
        nombre: "Hipotiroidismo primario",
        cie10: "E03.9",
        descripcion: "Déficit crónico de hormonas tiroideas con TSH elevada (> 4,5 mUI/L). Bien controlado con tratamiento sustitutivo. Sin síntomas francos.",
        medicacion: [
            { nombre: "Levotiroxina sódica", dosis: "75 mcg", frecuencia: "1 comprimido/24h en ayunas (30 min antes de desayuno)" }
        ],
        observaciones: "Control analítico (TSH, T4L) cada 6-12 meses. No tomar con calcio, hierro ni antiácidos. Referir síntomas de hiper o hipotiroidismo.",
        proxima_revision: "6 meses",
        especialista: "Dra. María Fuentes — Endocrinología",
        organos: ["thyroid"]
    },
    {
        nombre: "Fibrilación auricular paroxística",
        cie10: "I48.0",
        descripcion: "Arritmia supraventricular con episodios autolimitados (< 7 días). Puntuación CHA₂DS₂-VASc: 4. Anticoagulación indicada.",
        medicacion: [
            { nombre: "Rivaroxabán", dosis: "20 mg", frecuencia: "1 comprimido/24h con la cena" },
            { nombre: "Bisoprolol", dosis: "5 mg", frecuencia: "1 comprimido/24h en ayunas" }
        ],
        observaciones: "Holter 24h: 3 episodios FA < 6h en último registro. Sin cardioversión pendiente. INR no aplicable (ACOD). Avisar Urgencias si FA > 48h o deterioro hemodinámico.",
        proxima_revision: "3 meses",
        especialista: "Dra. Carmen Vidal — Cardiología",
        organos: ["heart"]
    },
    {
        nombre: "Trastorno de ansiedad generalizada",
        cie10: "F41.1",
        descripcion: "Ansiedad excesiva y preocupación persistente (> 6 meses) sobre múltiples áreas vitales, con dificultad para controlar la preocupación y síntomas somáticos asociados.",
        medicacion: [
            { nombre: "Sertralina", dosis: "100 mg", frecuencia: "1 comprimido/24h con desayuno" },
            { nombre: "Lorazepam", dosis: "1 mg", frecuencia: "Rescate: 1 comprimido a demanda (máx. 3×/semana)" }
        ],
        observaciones: "Seguimiento por Psiquiatría cada 2 meses. Terapia cognitivo-conductual en curso. Evitar benzodiacepinas > 4 semanas seguidas. Valorar reducción gradual lorazepam.",
        proxima_revision: "2 meses",
        especialista: "Dr. Pablo Navas — Neurología/Psiquiatría",
        organos: ["brain"]
    },
    {
        nombre: "Osteoporosis posmenopáusica",
        cie10: "M81.0",
        descripcion: "Densidad mineral ósea reducida (T-score < -2,5 en columna lumbar). Riesgo de fractura de cadera a 10 años (FRAX): 18%.",
        medicacion: [
            { nombre: "Alendronato", dosis: "70 mg", frecuencia: "1 comprimido semanal en ayunas (con agua, no acostarse 30 min)" },
            { nombre: "Calcio + Vitamina D3", dosis: "500 mg/800 UI", frecuencia: "1 comprimido/12h con comida" }
        ],
        observaciones: "Densitometría de control a los 2 años. Riesgo de caída: moderado (Test Timed Up & Go: 14 s). Ejercicio de impacto y equilibrio 3×/semana. Revisar suplementación si creatinina > 1,2.",
        proxima_revision: "6 meses",
        especialista: "Dra. Beatriz Ortiz — Reumatología",
        organos: ["bones", "spine"]
    },
    {
        nombre: "Insuficiencia cardíaca con FE preservada",
        cie10: "I50.9",
        descripcion: "IC-FEp (FEVI ≥ 50%). Clase funcional NYHA II. Etiología hipertensiva. BNP elevado en contexto de descompensaciones.",
        medicacion: [
            { nombre: "Furosemida", dosis: "40 mg", frecuencia: "1 comprimido/24h por la mañana" },
            { nombre: "Espironolactona", dosis: "25 mg", frecuencia: "1 comprimido/24h" },
            { nombre: "Sacubitril/Valsartán", dosis: "97/103 mg", frecuencia: "1 comprimido/12h" }
        ],
        observaciones: "Control de peso diario en domicilio. Acudir si aumento > 2 kg en 3 días. Dieta hiposódica < 2 g/día. Restricción hídrica 1,5 L/día en fases descompensadas.",
        proxima_revision: "6 semanas",
        especialista: "Dra. Carmen Vidal — Cardiología",
        organos: ["heart", "lungs"]
    },
    {
        nombre: "Síndrome de apnea obstructiva del sueño",
        cie10: "G47.33",
        descripcion: "IAH ≥ 30 eventos/hora (grave). Desaturaciones nocturnas recurrentes, hipersomnia diurna (Epworth 14/24). CPAP prescrito desde 2022.",
        medicacion: [
            { nombre: "CPAP", dosis: "9 cm H₂O (titulado)", frecuencia: "Durante todo el sueño nocturno (mín. 6 h/noche)" }
        ],
        observaciones: "Adherencia CPAP: 5,8 h/noche (registro tarjeta). IAH residual: 3,2. Control anual polisomnografía. Evitar sedantes y alcohol nocturno. Bajar peso objetivo -10 kg.",
        proxima_revision: "12 meses",
        especialista: "Dr. Andrés Soler — Neumología",
        organos: ["lungs", "brain"]
    }
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sr(seed: number, max: number): number {
    return Math.abs(((seed * 1664525 + 1013904223) | 0)) % max;
}

function formatDate(date: Date): string {
    return date.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Tarjeta Sanitaria Individual (TSI) ──────────────────────────────────────

const COMUNIDADES = ["28", "08", "41", "46", "30", "18", "33", "48", "20", "23"];

export function generateTSI(id: string): string {
    const seed = parseInt(id, 10) || id.charCodeAt(0);
    const cc = COMUNIDADES[sr(seed, COMUNIDADES.length)];
    const num = String(seed * 31337 % 10000000000).padStart(10, "0");
    return `${cc}${num}`;
}

// ─── Condición principal (rápida, sin generar historial completo) ─────────────

export function patientFirstCondition(id: string): string {
    const seed = parseInt(id, 10) || id.charCodeAt(0);
    return CONDICIONES[Math.abs((seed * 41) % CONDICIONES.length)].nombre;
}

// ─── Historial médico completo ────────────────────────────────────────────────

export function generateMedicalHistory(patient: Patient): MedicalCondition[] {
    const seed = parseInt(patient.paciente_id, 10) || patient.paciente_id.charCodeAt(0);
    const count = 2 + sr(seed * 3, 3); // 2–4 condiciones
    const used = new Set<number>();
    const result: MedicalCondition[] = [];

    for (let i = 0; i < count; i++) {
        let idx = sr(seed + i * 41, CONDICIONES.length);
        while (used.has(idx)) idx = (idx + 1) % CONDICIONES.length;
        used.add(idx);

        const cond = CONDICIONES[idx];
        const yearsAgo = 1 + sr(seed + i * 17, 10);
        const month = 1 + sr(seed + i * 29, 12);
        const year = 2026 - yearsAgo;
        const estados: MedicalCondition["estado"][] = ["activo", "controlado", "controlado", "resuelto"];

        result.push({
            ...cond,
            desde: `${String(month).padStart(2, "0")}/${year}`,
            estado: estados[sr(seed + i * 53, estados.length)]
        });
    }
    return result;
}

// ─── Citas ────────────────────────────────────────────────────────────────────

const ESPECIALISTAS: [string, string][] = [
    ["Dr. Ramón Pérez", "Medicina Interna"],
    ["Dra. Carmen Vidal", "Cardiología"],
    ["Dr. Andrés Soler", "Neumología"],
    ["Dra. María Fuentes", "Endocrinología"],
    ["Dr. Luis Casas", "Medicina de Familia"],
    ["Dra. Beatriz Ortiz", "Reumatología"],
    ["Dr. Pablo Navas", "Neurología"],
    ["Dra. Susana Herrero", "Oncología"]
];

const TIPOS_CITA = [
    "Consulta de seguimiento",
    "Revisión analítica",
    "Control de constantes",
    "Consulta con especialista",
    "Revisión oncológica",
    "Control cardiológico",
    "Evaluación social-sanitaria",
    "Revisión de medicación"
];

const RESULTADOS = [
    "Sin cambios relevantes. Próximo control en 3 meses.",
    "Se ajusta medicación. Revisar en 6 semanas.",
    "Derivado a especialista para valoración.",
    "Estable. Continuar tratamiento actual.",
    "Se solicita analítica de control.",
    "Mejoría significativa respecto a visita anterior.",
    "Se inicia nuevo tratamiento. Tolerancia a evaluar.",
    "Pendiente de prueba complementaria."
];

export function generateAppointments(patient: Patient): Appointment[] {
    const seed = parseInt(patient.paciente_id, 10) || patient.paciente_id.charCodeAt(0);
    const count = 3 + sr(seed, 3);
    const now = new Date(2026, 5, 10);
    const appts: Appointment[] = [];

    for (let i = 0; i < count; i++) {
        const daysBack = 7 + sr(seed + i * 37, 160);
        const fecha = new Date(now.getTime() - daysBack * 86400000);
        const [medico, especialidad] = ESPECIALISTAS[sr(seed + i * 19, ESPECIALISTAS.length)];
        appts.push({
            fecha: formatDate(fecha),
            tipo: TIPOS_CITA[sr(seed + i * 13, TIPOS_CITA.length)],
            medico,
            especialidad,
            resultado: RESULTADOS[sr(seed + i * 23, RESULTADOS.length)],
            estado: "completada"
        });
    }

    return appts.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
}

// ─── Seguimiento asistencial (River Flow) ────────────────────────────────────

export interface ProcedureStep {
    nombre: string;
    estado: "completado" | "en_curso" | "pendiente";
    fecha?: string;
}

const CONDICION_PASOS: Record<string, string[]> = {
    "I10":    ["Evaluación inicial", "Analítica basal", "Inicio tratamiento", "Control tensional", "ECG control", "Revisión 3m", "Mantenimiento anual"],
    "E11":    ["HbA1c inicial", "Inicio metformina", "Control 3 meses", "Cribado retinopatía", "Cribado nefropatía", "HbA1c semestral", "Rev. endocrina"],
    "E78.4":  ["Perfil lipídico", "Inicio estatinas", "Control 8 sem", "Ajuste dosis", "Control anual"],
    "J44.1":  ["Espirometría diagnóstica", "Educación inhalatoria", "Vacunación", "Control 4 meses", "Espirometría anual", "Rehabilitación resp."],
    "M17.1":  ["Radiografía bilateral", "Derivación reumatología", "Fisioterapia", "Valoración quirúrgica", "Control dolor"],
    "I87.2":  ["Eco-Doppler venoso", "Medias compresión", "Flebotónico", "Control 6 meses"],
    "E03.9":  ["TSH/T4L inicial", "Inicio levotiroxina", "Control 6 sem", "Ajuste dosis", "Control anual"],
    "I48.0":  ["Holter 24h", "Anticoagulación", "Control ritmo", "Ecocardiograma", "Rev. cardiología 3m"],
    "F41.1":  ["Evaluación inicial", "Inicio ISRS", "Derivación psiquiatría", "TCC en curso", "Revisión 2 meses", "Ajuste medicación"],
    "M81.0":  ["Densitometría ósea", "FRAX calculado", "Inicio bifosfonatos", "Supl. Ca+D", "Control 2 años"],
    "I50.9":  ["Ecocardiograma", "BNP/pro-BNP", "Inicio tratamiento", "Control peso diario", "Revisión 6 sem", "Control ecocard."],
    "G47.33": ["Polisomnografía", "Titulación CPAP", "Seguimiento adherencia", "Control 1 año", "Rev. neumología"],
};

export function generateProcedureSteps(condition: MedicalCondition, patientId: string): ProcedureStep[] {
    const pasos = CONDICION_PASOS[condition.cie10] ?? [];
    if (pasos.length === 0) return [];

    const [mmStr, yyyyStr] = condition.desde.split("/");
    const mm = parseInt(mmStr, 10) || 1;
    const yyyy = parseInt(yyyyStr, 10) || 2020;
    const yearsAgo = (2026 - yyyy) + (6 - mm) / 12;

    let completedCount: number;
    if (condition.estado === "resuelto") {
        completedCount = pasos.length;
    } else {
        completedCount = Math.min(pasos.length - 1, Math.max(0, Math.round(yearsAgo * 1.2)));
    }

    const seed = parseInt(patientId, 10) || patientId.charCodeAt(0);
    const now = new Date(2026, 5, 10);

    return pasos.map((paso, i) => {
        const estado: ProcedureStep["estado"] =
            i < completedCount ? "completado" :
            i === completedCount && condition.estado !== "resuelto" ? "en_curso" :
            "pendiente";

        let fecha: string | undefined;
        if (estado === "completado" && completedCount > 0) {
            const totalDays = Math.floor(yearsAgo * 365);
            const stepDays = Math.floor(totalDays / completedCount);
            const daysBack = (completedCount - i) * stepDays + (seed % 15);
            const d = new Date(now.getTime() - daysBack * 86400000);
            fecha = d.toLocaleDateString("es-ES", { month: "short", year: "numeric" });
        }

        return { nombre: paso, estado, fecha };
    });
}

// ─── Datos intrínsecos del paciente ──────────────────────────────────────────

export interface IntrinsicData {
    grupoSanguineo: string;
    alergias: string[];
    peso: number;          // kg
    talla: number;         // cm
    imc: number;
    tabaco: string;
    alcohol: string;
    actividadFisica: string;
    estadoCognitivo: string;
    dependencia: string;
    antecedentsFamiliares: string[];
    nMedicamentosActivos: number;
}

const GRUPOS_SANGUINEOS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const LISTA_ALERGIAS    = ["Penicilina", "AAS", "AINE", "Látex", "Sulfamidas", "Contraste yodado", "Metamizol", "Codeína"];
const LISTA_ANTECEDENTES = ["DM tipo 2", "HTA", "Cardiopatía isquémica", "Cáncer colorrectal", "Enfermedad renal crónica", "EPOC", "ACV", "Trombosis venosa profunda"];

const COGNITIVO_OPTS = ["Normal", "Déficit leve", "Deterioro moderado", "Deterioro grave"];
const DEPEND_OPTS    = ["Independiente", "Dep. leve", "Dep. moderada", "Dep. severa"];

export function generateIntrinsicData(patient: Patient): IntrinsicData {
    const seed = parseInt(patient.paciente_id, 10) || patient.paciente_id.charCodeAt(0);
    const isFemale = patient.sexo.toUpperCase().includes("MUJ");

    const grupoSanguineo = GRUPOS_SANGUINEOS[sr(seed * 7, GRUPOS_SANGUINEOS.length)];

    const baseWeight = isFemale ? 64 : 81;
    const peso = baseWeight + sr(seed * 3, 36) - 12;
    const baseTalla = isFemale ? 161 : 174;
    const talla = baseTalla + sr(seed * 5, 22) - 10;
    const imc = Math.round((peso / Math.pow(talla / 100, 2)) * 10) / 10;

    const tabaco          = TABACO_OPTS[sr(seed * 11, TABACO_OPTS.length)];
    const alcohol         = ALCOHOL_OPTS[sr(seed * 13, ALCOHOL_OPTS.length)];
    const actividadFisica = ACTIVIDAD_OPTS[sr(seed * 17, ACTIVIDAD_OPTS.length)];
    // Sesgar hacia valores normales en las escalas cognitiva/dependencia
    const estadoCognitivo = COGNITIVO_OPTS[Math.min(sr(seed * 19, 8), COGNITIVO_OPTS.length - 1)];
    const dependencia     = DEPEND_OPTS[Math.min(sr(seed * 23, 8), DEPEND_OPTS.length - 1)];

    const nAlergias = sr(seed * 29, 4);
    const alergias: string[] = nAlergias === 0
        ? ["Ninguna conocida"]
        : Array.from({ length: nAlergias }, (_, i) => LISTA_ALERGIAS[sr(seed + i * 37, LISTA_ALERGIAS.length)]);

    const nAntec = sr(seed * 31, 4);
    const antecedentsFamiliares: string[] = nAntec === 0
        ? ["Sin antecedentes relevantes"]
        : Array.from({ length: nAntec }, (_, i) => LISTA_ANTECEDENTES[sr(seed + i * 41, LISTA_ANTECEDENTES.length)]);

    const nMedicamentosActivos = 3 + sr(seed * 43, 9);

    return {
        grupoSanguineo, alergias, peso, talla, imc,
        tabaco, alcohol, actividadFisica,
        estadoCognitivo, dependencia,
        antecedentsFamiliares, nMedicamentosActivos,
    };
}

// ─── Recálculo de equidad cuando el médico edita datos del paciente ───────────

export function recomputeEquity(p: Patient): Patient {
    const ruralPenalty: Record<string, number> = {
        urbano: 0, periurbano: 3, rural: 8, rural_remoto: 16,
    };
    const ruralPen = ruralPenalty[p.ruralidad] ?? 0;

    // Reconteo de barreras activas
    const barriers = [
        p.transporte_propio?.toLowerCase() === "no",
        p.cuidador_disponible?.toLowerCase() === "no",
        p.barrera_idiomatica?.toLowerCase() === "si",
        p.ruralidad === "rural" || p.ruralidad === "rural_remoto",
        p.distancia_hospital_km > 50,
    ];
    const nBarreras = barriers.filter(Boolean).length;

    // Delta de equidad: función paramétrica
    const vulnContrib  = (p.vulnerabilidad_social / 100) * 18;
    const distContrib  = p.distancia_hospital_km > 30 ? (p.distancia_hospital_km - 30) * 0.18 : 0;
    const barrContrib  = nBarreras * 3.5;
    const deltaEquidad = Math.round((vulnContrib + distContrib + barrContrib + ruralPen) * 10) / 10;

    const ietp = Math.min(99, Math.round((p.ietp_base_sin_delta + deltaEquidad) * 10) / 10);

    const bandaIetp = ietp >= 80 ? "muy_alta"
        : ietp >= 65 ? "alta"
        : ietp >= 45 ? "media"
        : ietp >= 25 ? "baja" : "muy_baja";

    const rutaBase = p.ruta_base_sin_delta;
    const rutaRec  = ietp >= 75 ? "urgente"
        : ietp >= 55 ? "preferente"
        : ietp >= 35 ? "ordinaria" : "seguimiento";

    // Nivel educativo → contribuye al índice de soporte
    const eduWeight: Record<string, number> = {
        sin_estudios: -4, primaria: -2, secundaria: 0, universitario: 2,
    };
    const isNew = Math.max(0, Math.min(100,
        p.is + (eduWeight[p.nivel_educativo] ?? 0) - barrContrib * 0.5
    ));

    return {
        ...p,
        n_barreras_acceso:          nBarreras,
        delta_equidad:              deltaEquidad,
        ietp,
        banda_ietp_descriptiva:     bandaIetp,
        is:                         Math.round(isNew * 10) / 10,
        ruta_recomendada:           rutaRec,
        cambio_ruta_por_equidad:    rutaRec !== rutaBase,
        flag_barrera_transporte:    p.transporte_propio?.toLowerCase() === "no",
        flag_barrera_cuidador:      p.cuidador_disponible?.toLowerCase() === "no",
        flag_barrera_idioma:        p.barrera_idiomatica?.toLowerCase() === "si",
        flag_barrera_ruralidad:     p.ruralidad === "rural" || p.ruralidad === "rural_remoto",
        flag_desplazamiento_largo:  p.distancia_hospital_km > 50,
        flag_vulnerabilidad_alta:   p.vulnerabilidad_social >= 60,
        flag_vulnerabilidad_muy_alta: p.vulnerabilidad_social >= 80,
    };
}

export const TABACO_OPTS    = ["No fumador", "Ex-fumador (>10a)", "Ex-fumador (<5a)", "<10 cig/día", "≥10 cig/día"];
export const ALCOHOL_OPTS   = ["No consumidor", "Ocasional", "Moderado", "De riesgo"];
export const ACTIVIDAD_OPTS = ["Sedentario", "Ligera", "Moderada", "Activo"];
