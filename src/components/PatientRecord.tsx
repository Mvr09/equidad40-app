import { X, ZoomIn } from "lucide-react";
import { useMemo, useState } from "react";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patient: Patient;
    allPatients: Patient[];
    slotLabel: string;
    onOpenPatient: (patientId: string) => void;
};

function yesNoUnknown(value: string): string {
    const normalized = value.trim().toUpperCase();
    if (normalized === "SI") return "Si";
    if (normalized === "NO") return "No";
    return "No disponible";
}

function derivedSpanish(patient: Patient): string {
    if (patient.barrera_idiomatica.trim().toUpperCase() === "NO") return "Si o sin barrera idiomatica";
    if (patient.barrera_idiomatica.trim().toUpperCase() === "SI") return "No confirmado";
    return "No disponible";
}

function dataValue(value: string): string {
    return value.trim().length > 0 ? value : "No disponible";
}

function patientImage(patient: Patient): string {
    const bg = patient.sexo.toUpperCase().includes("MUJ") ? "#c7dff5" : "#d8e7de";
    const accent = patient.sexo.toUpperCase().includes("MUJ") ? "#8a5473" : "#32534d";
    const label = `P${patient.paciente_id}`;
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="0 0 420 420">
            <rect width="420" height="420" rx="52" fill="${bg}"/>
            <circle cx="210" cy="150" r="78" fill="${accent}" opacity="0.95"/>
            <path d="M88 342c22-64 72-102 122-102s100 38 122 102" fill="${accent}" opacity="0.95"/>
            <text x="210" y="388" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#ffffff">${label}</text>
        </svg>
    `;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildGeneralData(patient: Patient) {
    return [
        { label: "Nombre del paciente", value: `Paciente ${patient.paciente_id}`, available: true },
        { label: "Numero seguridad social", value: "No disponible en dataset", available: false },
        { label: "Sexo", value: dataValue(patient.sexo), available: true },
        { label: "Fecha de nacimiento", value: "No disponible en dataset", available: false },
        { label: "Edad", value: `${patient.edad} anos`, available: true },
        { label: "Direccion domicilio", value: "No disponible en dataset", available: false },
        { label: "Fumador", value: "No disponible en dataset", available: false },
        { label: "Situacion laboral", value: "No disponible en dataset", available: false },
        { label: "Educacion", value: dataValue(patient.nivel_educativo), available: true },
        { label: "Nacionalidad", value: "No disponible en dataset", available: false },
        { label: "Habla espanol", value: derivedSpanish(patient), available: true },
        { label: "Cuidador", value: yesNoUnknown(patient.cuidador_disponible), available: true },
        { label: "Vehiculo propio", value: yesNoUnknown(patient.transporte_propio), available: true },
        { label: "Grupo sanguineo", value: "No disponible en dataset", available: false },
        { label: "Territorio", value: dataValue(patient.territorio), available: true },
        { label: "Centro de referencia", value: dataValue(patient.centro), available: true },
        { label: "Ruralidad", value: dataValue(patient.ruralidad), available: true },
        { label: "Vulnerabilidad social", value: fmtNumber(patient.vulnerabilidad_social), available: true },
        { label: "Barreras de acceso", value: String(patient.n_barreras_acceso), available: true },
        { label: "Tiempo desplazamiento", value: `${fmtNumber(patient.tiempo_desplazamiento_min)} min`, available: true },
        { label: "Distancia al hospital", value: `${fmtNumber(patient.distancia_hospital_km)} km`, available: true },
        { label: "Ruta recomendada", value: humanize(patient.ruta_recomendada), available: true }
    ];
}

function buildAppointments(patient: Patient) {
    return [
        { label: "Ruta asistencial recomendada", value: humanize(patient.ruta_recomendada) },
        { label: "Ruta base sin ajuste", value: humanize(patient.ruta_base_sin_delta) },
        { label: "Prioridad relativa", value: humanize(patient.prioridad_relativa_mvp) },
        { label: "Accion propuesta", value: humanize(patient.accion_descriptiva) },
        { label: "Cambio de ruta por equidad", value: patient.cambio_ruta_por_equidad ? "Si" : "No" },
        { label: "Ranking clinico-social", value: `#${patient.rank_ietp}` }
    ];
}

function buildHistory(patient: Patient, allPatients: Patient[]) {
    const similarIds = patient.pacientes_similares_top5.split("|").filter(Boolean);
    const similarPatients = allPatients.filter((item) => similarIds.includes(item.paciente_id)).slice(0, 5);

    return {
        summary: [
            { label: "IC", value: fmtNumber(patient.ic) },
            { label: "IBE", value: fmtNumber(patient.ibe) },
            { label: "IE", value: fmtNumber(patient.ie) },
            { label: "IS", value: fmtNumber(patient.is) },
            { label: "Delta equidad", value: fmtNumber(patient.delta_equidad) },
            { label: "Cluster clinico-social", value: humanize(patient.cluster_label_descriptivo) }
        ],
        similarPatients
    };
}

function InfoCard({
    label,
    value,
    available = true
}: {
    label: string;
    value: string;
    available?: boolean;
}) {
    return (
        <div
            className={`grid min-h-[94px] gap-2 rounded-[20px] border px-4 py-4 ${
                available
                    ? "border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)]"
                    : "border-[color:var(--color-clinic-border)] bg-[rgba(244,239,230,0.64)]"
            }`}
        >
            <span className="m-0 text-sm text-[color:var(--color-clinic-soft)]">{label}</span>
            <strong className="text-base leading-6">{value}</strong>
        </div>
    );
}

export function PatientRecord({ patient, allPatients, slotLabel, onOpenPatient }: Props) {
    const [isImageOpen, setIsImageOpen] = useState(false);
    const generalData = buildGeneralData(patient);
    const appointments = buildAppointments(patient);
    const history = buildHistory(patient, allPatients);
    const imageSrc = useMemo(() => patientImage(patient), [patient]);

    return (
        <>
            <article className="grid gap-6 rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.92)] p-6 shadow-[var(--shadow-clinic-strong)] backdrop-blur-[12px]">
                <header className="grid gap-4 md:flex md:justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            className="group relative h-20 w-20 overflow-hidden rounded-full border border-[color:var(--color-clinic-border)] shadow-[var(--shadow-clinic)]"
                            onClick={() => setIsImageOpen(true)}
                            aria-label="Ampliar imagen del paciente"
                        >
                            <img src={imageSrc} alt={`Imagen del paciente ${patient.paciente_id}`} className="h-full w-full object-cover" />
                            <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white transition group-hover:bg-black/35">
                                <ZoomIn size={18} />
                            </span>
                        </button>

                        <div>
                            <p className="m-0 text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">{slotLabel}</p>
                            <h3 className="mt-1 text-3xl font-semibold tracking-[-0.04em]">Paciente {patient.paciente_id}</h3>
                            <p className="mt-1 text-sm text-[color:var(--color-clinic-soft)]">Nº seguridad social: No disponible en dataset</p>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <div className="grid min-w-[100px] gap-1 rounded-[18px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] px-4 py-3 shadow-[var(--shadow-clinic)]">
                            <span className="text-xs text-[color:var(--color-clinic-soft)]">Prioridad</span>
                            <strong className="text-xl">#{patient.rank_ietp}</strong>
                        </div>
                        <div className="grid min-w-[100px] gap-1 rounded-[18px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] px-4 py-3 shadow-[var(--shadow-clinic)]">
                            <span className="text-xs text-[color:var(--color-clinic-soft)]">IET-P</span>
                            <strong className="text-xl">{fmtNumber(patient.ietp)}</strong>
                        </div>
                    </div>
                </header>

                <section className="grid gap-4">
                    <div className="grid gap-2 md:flex md:items-end md:justify-between">
                        <div>
                            <h4 className="m-0 text-xl font-semibold">Datos generales</h4>
                            <p className="mt-1 max-w-[460px] text-sm leading-6 text-[color:var(--color-clinic-soft)]">
                                Ficha administrativa, social y de contexto clinico del expediente.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {generalData.map((item) => (
                            <InfoCard key={item.label} label={item.label} value={item.value} available={item.available} />
                        ))}
                    </div>
                </section>

                <section className="grid gap-4">
                    <div>
                        <h4 className="m-0 text-xl font-semibold">Citas</h4>
                        <p className="mt-1 max-w-[460px] text-sm leading-6 text-[color:var(--color-clinic-soft)]">
                            Resumen operativo de priorizacion y derivacion.
                        </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {appointments.map((item) => (
                            <InfoCard key={item.label} label={item.label} value={item.value} />
                        ))}
                    </div>
                </section>

                <section className="grid gap-4">
                    <div>
                        <h4 className="m-0 text-xl font-semibold">Historial medico</h4>
                        <p className="mt-1 max-w-[460px] text-sm leading-6 text-[color:var(--color-clinic-soft)]">
                            Indicadores disponibles en el modelo y pacientes similares para revision comparativa.
                        </p>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)]">
                        <div className="grid gap-3 sm:grid-cols-2">
                            {history.summary.map((item) => (
                                <InfoCard key={item.label} label={item.label} value={item.value} />
                            ))}
                        </div>

                        <div className="rounded-[20px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] px-4 py-4">
                            <span className="text-sm text-[color:var(--color-clinic-soft)]">Explicacion descriptiva</span>
                            <p className="mt-2 text-sm leading-7">{patient.explicacion_descriptiva}</p>
                        </div>
                    </div>

                    <div className="grid gap-3">
                        <div>
                            <h5 className="m-0 text-base font-semibold">Pacientes relacionados</h5>
                            <p className="mt-1 text-sm text-[color:var(--color-clinic-soft)]">
                                Seleccion rapida de perfiles sinteticos parecidos.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                            {history.similarPatients.map((similar) => (
                                <button
                                    key={similar.paciente_id}
                                    className="grid gap-1 rounded-[18px] bg-[color:var(--color-clinic-green-soft)] px-4 py-4 text-left text-[color:var(--color-clinic-ink)] transition hover:-translate-y-0.5"
                                    type="button"
                                    onClick={() => onOpenPatient(similar.paciente_id)}
                                >
                                    <strong>Paciente {similar.paciente_id}</strong>
                                    <span className="text-sm">{humanize(similar.cluster_label_descriptivo)}</span>
                                    <span className="text-sm">IET-P {fmtNumber(similar.ietp)}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
            </article>

            {isImageOpen ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6" onClick={() => setIsImageOpen(false)}>
                    <div
                        className="relative max-w-2xl rounded-[28px] bg-white p-4 shadow-2xl"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="absolute right-4 top-4 rounded-full bg-black/70 p-2 text-white"
                            onClick={() => setIsImageOpen(false)}
                            aria-label="Cerrar imagen ampliada"
                        >
                            <X size={18} />
                        </button>
                        <img src={imageSrc} alt={`Imagen ampliada del paciente ${patient.paciente_id}`} className="max-h-[80vh] w-full rounded-[20px] object-cover" />
                    </div>
                </div>
            ) : null}
        </>
    );
}
