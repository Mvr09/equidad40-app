import { Activity, BarChart2, Calendar, ChevronDown, ChevronRight, ChevronsLeft, ChevronsRight, ClipboardList, Filter, LogOut, Scale, Search, UserRound, X } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { LoginScreen } from "./components/LoginScreen";
import { PatientProfile } from "./components/PatientProfile";
import { PatientRecord } from "./components/PatientRecord";
import { fetchClusters, fetchCorrelations, fetchPatients } from "./lib/api";
import { fmtNumber, humanize } from "./lib/format";
import { patientFirstCondition } from "./lib/mockData";
import { patientName } from "./lib/names";
import { Clusters } from "./pages/Clusters";
import { Correlations } from "./pages/Correlations";
import { DataPage } from "./pages/Data";
import { Equity } from "./pages/Equity";
import { Overview } from "./pages/Overview";
import type { ClusterSummary, CorrelationPair, Patient } from "./types";

type View = "home" | "records" | "analytics" | "terms" | "patient";

type RecordSlot = {
    id: string;
    patientId: string | null;
};

const DOCTOR = {
    name: "Dra. Elena Martín",
    role: "Medicina interna",
    avatar: "EM"
};

function sortByRelevance(a: Patient, b: Patient): number {
    if (a.rank_ietp !== b.rank_ietp) return a.rank_ietp - b.rank_ietp;
    if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva) {
        return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
    }
    return b.ietp - a.ietp;
}

function counts(values: string[]): Record<string, number> {
    return values.reduce<Record<string, number>>((acc, value) => {
        acc[value] = (acc[value] ?? 0) + 1;
        return acc;
    }, {});
}

function createSlot(patientId: string | null): RecordSlot {
    return {
        id: `slot-${Math.random().toString(36).slice(2, 10)}`,
        patientId
    };
}

function useCountUp(target: number, duration = 900): number {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (target === 0) return;
        setValue(0);
        const steps = Math.ceil(duration / 16);
        let step = 0;
        const id = setInterval(() => {
            step++;
            setValue(Math.round((step / steps) * target));
            if (step >= steps) clearInterval(id);
        }, 16);
        return () => clearInterval(id);
    }, [target, duration]);
    return value;
}

function AnimatedMetric({ label, target, hint, accent, icon, active, onClick }: {
    label: string; target: number; hint: string; accent?: boolean; icon?: React.ReactNode; active?: boolean; onClick?: () => void;
}) {
    const value = useCountUp(target);
    const Tag = onClick ? "button" : "div";
    return (
        <Tag
            type={onClick ? "button" : undefined}
            onClick={onClick}
            className={`rounded-[22px] border p-5 shadow-[var(--shadow-clinic)] transition-all hover:-translate-y-0.5 text-left w-full ${
                accent
                    ? "border-[color:var(--color-clinic-green)] bg-[color:var(--color-clinic-green)] text-white"
                    : active
                        ? "border-[color:var(--color-clinic-green)] bg-[color:var(--color-clinic-green-soft)]"
                        : "border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)]"
            } ${onClick ? "cursor-pointer active:scale-[0.98]" : ""}`}
        >
            {icon && <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-[14px] ${accent ? "bg-white/15" : "bg-[color:var(--color-clinic-green-soft)]"}`}>{icon}</div>}
            <p className={`text-sm ${accent ? "text-stone-200/80" : "text-[color:var(--color-clinic-soft)]"}`}>{label}</p>
            <p className={`mt-1.5 text-3xl font-bold tracking-[-0.05em] tabular-nums ${accent ? "text-white" : ""}`}>{value}</p>
            <p className={`mt-1.5 text-xs ${accent ? "text-stone-300/70" : "text-[color:var(--color-clinic-soft)]"}`}>
                {onClick ? <span className="underline underline-offset-2">{hint}</span> : hint}
            </p>
        </Tag>
    );
}

function TermsPage() {
    return (
        <section className="grid gap-6">
            <div className="rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.92)] p-6 shadow-[var(--shadow-clinic-strong)]">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Legal</p>
                <h2 className="mt-2 text-4xl font-semibold tracking-[-0.05em]">Terminos y condiciones de uso</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[color:var(--color-clinic-soft)]">
                    Este entorno esta orientado a revision clinica asistida, con datos sinteticos y necesidad de validacion humana en todo momento.
                </p>
            </div>

            <div className="grid gap-4">
                {[
                    {
                        title: "1. Objeto de la plataforma",
                        body: "La aplicacion sirve para consultar expedientes sinteticos, comparar perfiles, visualizar indicadores descriptivos y apoyar la revision operativa del medico. No sustituye criterio clinico ni constituye un sistema autonomo de decision."
                    },
                    {
                        title: "2. Naturaleza de los datos",
                        body: "Los datos mostrados en esta demo son sinteticos. Cualquier campo ausente se identifica como no disponible y no debe inferirse ni completarse automaticamente sin una fuente validada."
                    },
                    {
                        title: "3. Uso profesional permitido",
                        body: "El uso queda limitado a personal autorizado para formacion, validacion de procesos, evaluacion de equidad, demostracion funcional y revision humana supervisada."
                    },
                    {
                        title: "4. Limitaciones clinicas",
                        body: "Las prioridades, rutas, clusters, correlaciones y recomendaciones visualizadas son descriptivas. No equivalen a diagnostico, pronostico, prescripcion ni indicacion clinica definitiva."
                    },
                    {
                        title: "5. Seguridad y acceso",
                        body: "Cada profesional debe proteger su sesion, no compartir credenciales ni exponer informacion sensible fuera de los canales autorizados. El cierre de sesion debe realizarse al finalizar el uso."
                    },
                    {
                        title: "6. Trazabilidad y responsabilidad",
                        body: "Cualquier decision clinica tomada a partir de la plataforma debe quedar respaldada por comprobacion documental, historia clinica real y criterio profesional del medico responsable."
                    },
                    {
                        title: "7. Privacidad y cumplimiento",
                        body: "La integracion futura con datos reales requerira medidas de minimizacion, control de acceso, cifrado, registro de actividad, evaluacion de impacto y adecuacion al marco normativo aplicable."
                    },
                    {
                        title: "8. Disponibilidad y cambios",
                        body: "La plataforma puede modificarse, limitar funciones o actualizar visualizaciones sin previo aviso durante su fase de desarrollo, siempre preservando la integridad del entorno desplegado."
                    }
                ].map((section) => (
                    <article key={section.title} className="rounded-[24px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] p-5 shadow-[var(--shadow-clinic)]">
                        <h3 className="text-xl font-semibold tracking-[-0.03em]">{section.title}</h3>
                        <p className="mt-2 text-sm leading-7 text-[color:var(--color-clinic-soft)]">{section.body}</p>
                    </article>
                ))}
            </div>
        </section>
    );
}

function HomeDashboard({
    patients, onOpenRecords, onOpenPatient,
    reviewedPatients, onToggleReviewed,
    isConsultasOpen, setIsConsultasOpen,
    isPendientesOpen, setIsPendientesOpen
}: {
    patients: Patient[];
    onOpenRecords: () => void;
    onOpenPatient: (patientId: string) => void;
    reviewedPatients: Set<string>;
    onToggleReviewed: (id: string) => void;
    isConsultasOpen: boolean;
    setIsConsultasOpen: (v: boolean) => void;
    isPendientesOpen: boolean;
    setIsPendientesOpen: (v: boolean) => void;
}) {
    const urgentPatients = [...patients]
        .filter((p) => p.cohorte_top_revision || p.rank_ietp <= 10)
        .sort(sortByRelevance)
        .slice(0, 5);

    const pendientesPatients = [...patients]
        .filter((p) => p.cohorte_top_revision)
        .sort(sortByRelevance)
        .slice(0, 20);

    const topRevision = pendientesPatients.length;
    const alertas = patients.filter((p) => p.rank_ietp <= 5).length;

    const today = new Date();
    const seed = today.getDate() + today.getMonth() * 31;
    const consultasHoy = 6 + (seed % 9);
    // Consultas de hoy: tomar los primeros consultasHoy de urgentes
    const consultasPacientes = urgentPatients.slice(0, consultasHoy).length > 0
        ? [...patients].sort(sortByRelevance).slice(0, consultasHoy)
        : [];
    const revisadosHoy = consultasPacientes.filter((p) => reviewedPatients.has(p.paciente_id)).length;

    const proxCita = urgentPatients[0];
    const now = today.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

    return (
        <section className="grid gap-6 animate-fade-slide">
            
            {/* Hero */}
            <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
                <div className="relative overflow-hidden rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.94)] p-7 shadow-[var(--shadow-clinic-strong)]">
                    {/* Doctor's Care — marca de la plataforma, esquina superior derecha */}
                    <img
                        src="/doctors-care-logo.svg"
                        alt="Doctor's Care"
                        aria-hidden="true"
                        className="pointer-events-none absolute right-6 top-5 select-none opacity-[0.12]"
                        style={{ width: "clamp(120px, 12vw, 200px)" }}
                    />
                    <p className="text-[11px] uppercase tracking-[0.15em] text-[color:var(--color-clinic-soft)]">{now}</p>
                    <h2 className="mt-2 text-4xl font-bold tracking-[-0.05em]">Buenas, <span className="text-[color:var(--color-clinic-green)]">Dra. Martín</span></h2>
                    <p className="mt-2 max-w-xl text-sm leading-7 text-[color:var(--color-clinic-soft)]">
                        Tiene <strong className="text-[color:var(--color-clinic-ink)]">{consultasHoy} consultas programadas</strong> hoy
                        {revisadosHoy > 0 && <> · <strong className="text-emerald-700">{revisadosHoy} revisadas</strong></>}
                        {" "}y <strong className="text-[color:var(--color-clinic-ink)]">{alertas} pacientes</strong> de alta prioridad.
                    </p>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <AnimatedMetric
                            label="Consultas hoy"
                            target={consultasHoy}
                            hint={isConsultasOpen ? "Ocultar listado" : "Ver listado del día"}
                            accent
                            active={isConsultasOpen}
                            icon={<Calendar size={16} color="white" />}
                            onClick={() => setIsConsultasOpen(!isConsultasOpen)}
                        />
                        <AnimatedMetric
                            label="Pendientes revisión"
                            target={topRevision}
                            hint={isPendientesOpen ? "Ocultar listado" : "Ver pendientes"}
                            active={isPendientesOpen}
                            icon={<ClipboardList size={16} color="var(--color-clinic-green)" />}
                            onClick={() => setIsPendientesOpen(!isPendientesOpen)}
                        />
                        <AnimatedMetric
                            label="Alta prioridad"
                            target={alertas}
                            hint="Rank IET-P ≤ 5"
                            icon={<Activity size={16} color="var(--color-clinic-green)" />}
                        />
                        <AnimatedMetric
                            label="Revisados hoy"
                            target={revisadosHoy}
                            hint={`de ${consultasHoy} consultas del día`}
                            icon={<UserRound size={16} color="var(--color-clinic-green)" />}
                        />
                    </div>
                </div>

                {/* Próxima cita destacada */}
                <div className="flex flex-col gap-4">
                    <div className="flex-1 rounded-[28px] border border-[color:var(--color-clinic-green)] bg-[color:var(--color-clinic-green)] p-6 text-white shadow-[var(--shadow-clinic-strong)]">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-stone-200/60">Próxima revisión prioritaria</p>
                        {proxCita ? (
                            <>
                                <p className="mt-3 text-xl font-bold leading-tight">{patientName(proxCita.paciente_id, proxCita.sexo)}</p>
                                <p className="mt-1 text-sm text-stone-200/75">{humanize(proxCita.accion_descriptiva)}</p>
                                <p className="mt-3 text-[11px] text-stone-300/60">IET-P {fmtNumber(proxCita.ietp)} · Prioridad #{proxCita.rank_ietp}</p>
                                <button
                                    className="mt-4 w-full rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-[color:var(--color-clinic-green)] transition hover:-translate-y-0.5 active:scale-[0.98]"
                                    onClick={() => onOpenPatient(proxCita.paciente_id)}
                                >Abrir expediente →</button>
                            </>
                        ) : null}
                    </div>
                    <button
                        className="rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] px-5 py-4 text-left shadow-[var(--shadow-clinic)] transition hover:-translate-y-0.5"
                        onClick={onOpenRecords}
                    >
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Vista rápida</p>
                        <p className="mt-1 font-semibold">Abrir expedientes</p>
                        <p className="mt-0.5 text-xs text-[color:var(--color-clinic-soft)]">Compara varios perfiles a la vez</p>
                    </button>
                </div>
            </div>

            {/* Panel — Consultas hoy */}
            {isConsultasOpen && (
                <div className="animate-fade-slide rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] p-6 shadow-[var(--shadow-clinic)]">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-xl font-bold tracking-tight">Consultas del día</h3>
                            <p className="mt-0.5 text-sm text-[color:var(--color-clinic-soft)]">{consultasHoy} pacientes programados para hoy · {revisadosHoy} revisados</p>
                        </div>
                        <button onClick={() => setIsConsultasOpen(false)} className="rounded-xl p-1.5 text-[color:var(--color-clinic-soft)] hover:bg-[color:var(--color-clinic-green-soft)] transition">
                            <X size={16} />
                        </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        {consultasPacientes.map((p, i) => {
                            const rev = reviewedPatients.has(p.paciente_id);
                            return (
                                <div key={p.paciente_id} style={{ animationDelay: `${i * 0.04}s` }}
                                    className="animate-fade-slide flex items-center gap-3 rounded-[18px] border border-[color:var(--color-clinic-border)] bg-white px-4 py-3">
                                    <button
                                        className="group flex-1 text-left"
                                        onClick={() => onOpenPatient(p.paciente_id)}
                                    >
                                        <p className={`text-sm font-semibold leading-snug group-hover:text-[color:var(--color-clinic-green)] transition ${rev ? "line-through opacity-50" : ""}`}>
                                            {patientName(p.paciente_id, p.sexo)}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-[color:var(--color-clinic-soft)]">{p.edad} a · {p.territorio}</p>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleReviewed(p.paciente_id); }}
                                        title={rev ? "Marcar como pendiente" : "Marcar como revisado"}
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                            rev
                                                ? "border-emerald-500 bg-emerald-500 text-white"
                                                : "border-[color:var(--color-clinic-border)] text-[color:var(--color-clinic-soft)] hover:border-emerald-400 hover:text-emerald-600"
                                        }`}
                                    >
                                        {rev ? "✓" : "○"}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Panel — Pendientes revisión */}
            {isPendientesOpen && (
                <div className="animate-fade-slide rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] p-6 shadow-[var(--shadow-clinic)]">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-xl font-bold tracking-tight">Pendientes de revisión</h3>
                            <p className="mt-0.5 text-sm text-[color:var(--color-clinic-soft)]">
                                {pendientesPatients.filter((p) => !reviewedPatients.has(p.paciente_id)).length} sin revisar de {topRevision}
                            </p>
                        </div>
                        <button onClick={() => setIsPendientesOpen(false)} className="rounded-xl p-1.5 text-[color:var(--color-clinic-soft)] hover:bg-[color:var(--color-clinic-green-soft)] transition">
                            <X size={16} />
                        </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                        {pendientesPatients.map((p, i) => {
                            const rev = reviewedPatients.has(p.paciente_id);
                            return (
                                <div key={p.paciente_id} style={{ animationDelay: `${i * 0.03}s` }}
                                    className="animate-fade-slide flex items-center gap-3 rounded-[18px] border border-[color:var(--color-clinic-border)] bg-white px-4 py-3">
                                    <button className="group flex-1 text-left" onClick={() => onOpenPatient(p.paciente_id)}>
                                        <p className={`text-sm font-semibold leading-snug group-hover:text-[color:var(--color-clinic-green)] transition ${rev ? "opacity-40" : ""}`}>
                                            {patientName(p.paciente_id, p.sexo)}
                                        </p>
                                        <p className="mt-0.5 text-[11px] text-[color:var(--color-clinic-soft)]">
                                            Prioridad #{p.rank_ietp} · IET-P {fmtNumber(p.ietp)}
                                        </p>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onToggleReviewed(p.paciente_id); }}
                                        title={rev ? "Marcar como pendiente" : "Marcar como revisado"}
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                                            rev
                                                ? "border-emerald-500 bg-emerald-500 text-white"
                                                : "border-[color:var(--color-clinic-border)] text-[color:var(--color-clinic-soft)] hover:border-emerald-400 hover:text-emerald-600"
                                        }`}
                                    >
                                        {rev ? "✓" : "○"}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Cola prioritaria */}
            <div className="rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] p-6 shadow-[var(--shadow-clinic)]">
                <div className="flex items-center justify-between gap-4 mb-5">
                    <div>
                        <h3 className="text-2xl font-bold tracking-[-0.04em]">Cola prioritaria</h3>
                        <p className="mt-1 text-sm text-[color:var(--color-clinic-soft)]">Pacientes con mayor urgencia según IET-P y cohorte</p>
                    </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
                    {urgentPatients.map((patient, i) => {
                        const rev = reviewedPatients.has(patient.paciente_id);
                        return (
                            <button
                                key={patient.paciente_id}
                                style={{ animationDelay: `${i * 0.07}s` }}
                                className={`animate-fade-slide grid gap-2 rounded-[22px] border px-4 py-4 text-left transition hover:-translate-y-1 hover:shadow-[var(--shadow-clinic)] active:scale-[0.98] ${
                                    rev ? "border-emerald-200 bg-emerald-50/60" : "border-[color:var(--color-clinic-border)] bg-white"
                                }`}
                                type="button"
                                onClick={() => onOpenPatient(patient.paciente_id)}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <strong className={`text-sm leading-snug ${rev ? "opacity-50" : ""}`}>{patientName(patient.paciente_id, patient.sexo)}</strong>
                                    <div className="flex shrink-0 items-center gap-1">
                                        {rev && <span className="text-emerald-500 text-xs font-bold">✓</span>}
                                        <span className="rounded-full bg-[color:var(--color-clinic-green)] px-2.5 py-0.5 text-[11px] font-bold text-white">#{patient.rank_ietp}</span>
                                    </div>
                                </div>
                                <p className="text-xs text-[color:var(--color-clinic-soft)] leading-snug">{humanize(patient.accion_descriptiva)}</p>
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                    <span className="rounded-full bg-[color:var(--color-clinic-green-soft)] px-2 py-0.5 text-[10px] font-medium text-[color:var(--color-clinic-green)]">IET-P {fmtNumber(patient.ietp)}</span>
                                    <span className="rounded-full bg-[rgba(59,71,67,0.07)] px-2 py-0.5 text-[10px]">{patient.territorio}</span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

function AnalyticsHub({
    patients,
    clusters,
    correlations,
    onOpenPatient
}: {
    patients: Patient[];
    clusters: ClusterSummary[];
    correlations: CorrelationPair[];
    onOpenPatient: (patientId: string) => void;
}) {
    const [tab, setTab] = useState<"overview" | "equity" | "clusters" | "correlations" | "data">("overview");
    const tabs = [
        { id: "overview", label: "Resumen" },
        { id: "equity", label: "Equidad" },
        { id: "clusters", label: "Clusters" },
        { id: "correlations", label: "Correlaciones" },
        { id: "data", label: "Datos" }
    ] as const;

    return (
        <section className="grid gap-6">
            <div className="rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.92)] p-6 shadow-[var(--shadow-clinic-strong)]">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Analitica</p>
                <h2 className="mt-2 text-4xl font-semibold tracking-[-0.05em]">Exploracion clinica y de equidad</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-[color:var(--color-clinic-soft)]">
                    Recupera la analitica original sin salir del nuevo entorno clinico. Puedes abrir un expediente desde cualquier tabla o grafico.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                    {tabs.map((item) => (
                        <button
                            key={item.id}
                            className={`rounded-full px-4 py-2 text-sm transition ${tab === item.id ? "bg-[color:var(--color-clinic-green)] text-white" : "bg-[color:var(--color-clinic-green-soft)] text-[color:var(--color-clinic-ink)]"}`}
                            type="button"
                            onClick={() => setTab(item.id)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>
            <div className="analytics-scope">
                {tab === "overview" ? <Overview patients={patients} onSelectPatient={onOpenPatient} /> : null}
                {tab === "equity" ? <Equity patients={patients} onSelectPatient={onOpenPatient} /> : null}
                {tab === "clusters" ? <Clusters patients={patients} clusterSummary={clusters} onSelectPatient={onOpenPatient} /> : null}
                {tab === "correlations" ? <Correlations correlations={correlations} /> : null}
                {tab === "data" ? <DataPage patients={patients} onSelectPatient={onOpenPatient} /> : null}
            </div>
        </section>
    );
}

export default function App() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [clusters, setClusters] = useState<ClusterSummary[]>([]);
    const [correlations, setCorrelations] = useState<CorrelationPair[]>([]);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [territorio, setTerritorio] = useState("todos");
    const [ruralidad, setRuralidad] = useState("todos");
    const [sexo, setSexo] = useState("todos");
    const [ruta, setRuta] = useState("todos");
    const [currentView, setCurrentView] = useState<View>("home");
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [recordSlots, setRecordSlots] = useState<RecordSlot[]>([]);
    const [draggedPatientId, setDraggedPatientId] = useState<string | null>(null);
    const [areFiltersOpen, setAreFiltersOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [comparePatientId, setComparePatientId] = useState<string | null>(null);
    const [comparePatientId2, setComparePatientId2] = useState<string | null>(null);
    const [isDropTarget, setIsDropTarget] = useState(false);
    const [isNavExpanded, setIsNavExpanded] = useState(false);
    const [sidebarPage, setSidebarPage] = useState(0);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [reviewedPatients, setReviewedPatients] = useState<Set<string>>(new Set());
    const [isConsultasOpen, setIsConsultasOpen] = useState(false);
    const [isPendientesOpen, setIsPendientesOpen] = useState(false);

    function toggleReviewed(patientId: string) {
        setReviewedPatients((prev) => {
            const next = new Set(prev);
            if (next.has(patientId)) next.delete(patientId);
            else next.add(patientId);
            return next;
        });
    }

    useEffect(() => {
        Promise.all([fetchPatients(), fetchClusters(), fetchCorrelations()])
            .then(([patientsData, clustersData, correlationsData]) => {
                const sortedPatients = [...patientsData].sort(sortByRelevance);
                setPatients(sortedPatients);
                setClusters(clustersData);
                setCorrelations(correlationsData);
                setRecordSlots([createSlot(sortedPatients[0]?.paciente_id ?? null), createSlot(sortedPatients[1]?.paciente_id ?? null)]);
            })
            .catch((error: unknown) => {
                setLoadError(error instanceof Error ? error.message : "Error cargando datos");
            });
    }, []);

    const territorios = useMemo(() => Array.from(new Set(patients.map((patient) => patient.territorio).filter(Boolean))).sort(), [patients]);
    const ruralidades = useMemo(() => Array.from(new Set(patients.map((patient) => patient.ruralidad).filter(Boolean))).sort(), [patients]);
    const sexos = useMemo(() => Array.from(new Set(patients.map((patient) => patient.sexo).filter(Boolean))).sort(), [patients]);
    const rutas = useMemo(() => Array.from(new Set(patients.map((patient) => patient.ruta_recomendada).filter(Boolean))).sort(), [patients]);

    const filteredPatients = useMemo(() => {
        const normalizedQuery = search.trim().toLowerCase();

        return patients.filter((patient) => {
            const matchesTerritory = territorio === "todos" || patient.territorio === territorio;
            const matchesRuralidad = ruralidad === "todos" || patient.ruralidad === ruralidad;
            const matchesSexo = sexo === "todos" || patient.sexo === sexo;
            const matchesRuta = ruta === "todos" || patient.ruta_recomendada === ruta;
            const patientDisplayName = `paciente ${patient.paciente_id}`.toLowerCase();
            const fullName = patientName(patient.paciente_id, patient.sexo).toLowerCase();
            const matchesQuery =
                normalizedQuery.length === 0 ||
                patient.paciente_id.toLowerCase().includes(normalizedQuery) ||
                patientDisplayName.includes(normalizedQuery) ||
                fullName.includes(normalizedQuery);

            return matchesTerritory && matchesRuralidad && matchesSexo && matchesRuta && matchesQuery;
        });
    }, [patients, search, territorio, ruralidad, sexo, ruta]);

    const slotsWithPatients = recordSlots.map((slot) => ({
        ...slot,
        patient:
            filteredPatients.find((patient) => patient.paciente_id === slot.patientId) ??
            patients.find((patient) => patient.paciente_id === slot.patientId) ??
            null
    }));

    useEffect(() => {
        if (recordSlots.length === 0 && patients.length > 0) {
            setRecordSlots([createSlot(patients[0]?.paciente_id ?? null)]);
        }
    }, [patients, recordSlots.length]);

    function ensureRecordsView() {
        setCurrentView("records");
    }

    function assignPatientToSlot(slotId: string, patientId: string) {
        setRecordSlots((current) => current.map((slot) => (slot.id === slotId ? { ...slot, patientId } : slot)));
        ensureRecordsView();
    }

    function openPatient(patientId: string) {
        setSelectedPatientId(patientId);
        setComparePatientId(null);
        setComparePatientId2(null);
        setCurrentView("patient");
    }

    function openPatientInSlot(patientId: string) {
        setRecordSlots((current) => {
            if (current.length === 0) return [createSlot(patientId)];
            return current.map((slot, index) => (index === 0 ? { ...slot, patientId } : slot));
        });
        ensureRecordsView();
    }

    function addComparisonSlot() {
        const alreadyOpenIds = new Set(recordSlots.map((slot) => slot.patientId).filter(Boolean));
        const fallbackPatient = filteredPatients.find((patient) => !alreadyOpenIds.has(patient.paciente_id)) ?? filteredPatients[0] ?? null;
        setRecordSlots((current) => [...current, createSlot(fallbackPatient?.paciente_id ?? null)]);
    }

    function removeSlot(slotId: string) {
        setRecordSlots((current) => (current.length > 1 ? current.filter((slot) => slot.id !== slotId) : current));
    }


    const selectedPatient = patients.find((p) => p.paciente_id === selectedPatientId) ?? null;

    const VIEW_TITLES: Record<View, { eyebrow: string; heading: string; description: string }> = {
        home: { eyebrow: "Inicio", heading: "Centro médico", description: "Vista inicial con información relevante de la sesión clínica." },
        records: { eyebrow: "Expedientes", heading: "Comparador de expedientes", description: "Arrastra pacientes desde el lateral y suéltalos en cualquier ventana para comparar perfiles." },
        analytics: { eyebrow: "Analítica", heading: "Analítica clínica", description: "Acceso a la analítica integrada en el entorno clínico." },
        terms: { eyebrow: "Legal", heading: "Términos y condiciones", description: "Consulta las condiciones de uso, límites clínicos y requisitos de validación del sistema." },
        patient: {
            eyebrow: "Ficha del paciente",
            heading: selectedPatient ? patientName(selectedPatient.paciente_id, selectedPatient.sexo) : "Paciente",
            description: selectedPatient ? `Expediente #${selectedPatient.paciente_id} · ${humanize(selectedPatient.ruta_recomendada)}` : ""
        }
    };

    const currentMeta = VIEW_TITLES[currentView];

    if (!isLoggedIn) {
        return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
    }

    return (
        <div className="min-h-screen bg-transparent text-[var(--color-clinic-ink)]">
            {/* Logout confirmation modal */}
            {showLogoutConfirm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="animate-fade-slide mx-4 w-full max-w-sm rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,253,248,0.98)] p-7 shadow-[0_32px_80px_rgba(28,39,36,0.22)]">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[color:var(--color-clinic-soft)]">Sesión activa</p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight">¿Cerrar sesión?</h2>
                        <p className="mt-2 text-sm leading-6 text-[color:var(--color-clinic-soft)]">
                            Saldrás de la plataforma. Asegúrate de haber guardado cualquier cambio importante antes de continuar.
                        </p>
                        <div className="mt-6 flex gap-3">
                            <button
                                className="flex-1 rounded-[16px] border border-[color:var(--color-clinic-border)] bg-white px-4 py-2.5 text-sm font-medium transition hover:bg-[color:var(--color-clinic-green-soft)]"
                                onClick={() => setShowLogoutConfirm(false)}
                            >
                                Cancelar
                            </button>
                            <button
                                className="flex-1 rounded-[16px] bg-[color:var(--color-clinic-green)] px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5"
                                onClick={() => { setIsLoggedIn(false); setShowLogoutConfirm(false); }}
                            >
                                Sí, cerrar sesión
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Mobile top bar */}
            <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[color:var(--color-clinic-green)] px-4 py-3 lg:hidden">
                <div className="flex items-center gap-3">
                    <img src="/hospital-logo.svg" alt="Logo hospitalario" className="h-8 w-auto object-contain brightness-0 invert" />
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{currentMeta.heading}</span>
                    <button
                        className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20"
                        type="button"
                        aria-label="Abrir menu"
                        onClick={() => setIsMobileMenuOpen((v) => !v)}
                    >
                        {isMobileMenuOpen ? <X size={20} /> : <ChevronRight size={20} />}
                    </button>
                </div>
            </div>

            {/* Mobile drawer overlay */}
            {isMobileMenuOpen ? (
                <div
                    className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            ) : null}

            <div className={`grid min-h-screen ${isSidebarOpen ? "lg:grid-cols-[320px_minmax(0,1fr)]" : "grid-cols-1"}`}>
                {/* Sidebar — desktop sticky, mobile slide-in drawer */}
                <aside className={`
                    fixed inset-y-0 left-0 z-40 w-[300px] bg-[color:var(--color-clinic-green)] text-stone-100 transition-transform duration-300
                    ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
                    lg:static lg:w-auto lg:translate-x-0 lg:top-0 lg:h-screen lg:sticky
                    ${isSidebarOpen ? "lg:flex lg:flex-col lg:gap-5 lg:px-6 lg:py-6" : "lg:hidden"}
                    flex flex-col gap-5 px-5 py-6 overflow-y-auto
                `}>
                    {/* Logo + close — sin tarjeta, elementos sueltos */}
                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            aria-label="Ir al inicio"
                            onClick={() => { setCurrentView("home"); setIsMobileMenuOpen(false); }}
                            className="rounded-xl p-0.5 transition hover:opacity-75 active:scale-95"
                        >
                            <img
                                src="/hospital-logo.svg"
                                alt="Logo hospitalario"
                                className="h-10 w-auto object-contain brightness-0 invert"
                            />
                        </button>
                        <button
                            className="hidden lg:flex shrink-0 rounded-xl p-1.5 text-white/60 transition hover:text-white hover:bg-white/10"
                            type="button"
                            aria-label="Ocultar menú lateral"
                            onClick={() => setIsSidebarOpen(false)}
                        >
                            <ChevronsLeft size={18} />
                        </button>
                    </div>

                    {/* Navigation — Inicio unificado con desplegable integrado */}
                    <nav className="grid gap-1">
                        {/* Botón unificado: zona izquierda = ir a Inicio, zona derecha = desplegar secciones */}
                        <div className={`flex items-stretch overflow-hidden rounded-2xl transition-all ${
                            currentView !== "analytics"
                                ? "bg-white shadow-md"
                                : "bg-white/10"
                        }`}>
                            {/* Zona izquierda: navegar a Inicio */}
                            <button
                                type="button"
                                className={`flex flex-1 items-center gap-2.5 px-4 py-2.5 text-sm font-medium transition-colors ${
                                    currentView !== "analytics"
                                        ? "text-[color:var(--color-clinic-green)]"
                                        : "text-stone-200 hover:bg-white/10"
                                }`}
                                onClick={() => { setCurrentView("home"); setIsMobileMenuOpen(false); setIsNavExpanded(false); }}
                            >
                                Inicio
                            </button>
                            {/* Separador visual */}
                            <div className={`my-1.5 w-px ${currentView !== "analytics" ? "bg-[color:var(--color-clinic-border)]" : "bg-white/20"}`} />
                            {/* Zona derecha: desplegar secciones */}
                            <button
                                type="button"
                                aria-label="Más secciones"
                                className={`flex items-center justify-center px-3 transition-colors ${
                                    currentView !== "analytics"
                                        ? "text-[color:var(--color-clinic-green)] hover:bg-[color:var(--color-clinic-green-soft)]"
                                        : "text-stone-300 hover:bg-white/10"
                                }`}
                                onClick={() => setIsNavExpanded((v) => !v)}
                            >
                                <ChevronDown
                                    size={14}
                                    className={`transition-transform duration-200 ${isNavExpanded ? "rotate-180" : ""}`}
                                />
                            </button>
                        </div>

                        {/* Sub-ítems desplegables */}
                        {isNavExpanded && (
                            <button
                                type="button"
                                className={`ml-4 flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
                                    currentView === "analytics"
                                        ? "bg-white text-[color:var(--color-clinic-green)] shadow-md"
                                        : "text-stone-300 hover:bg-white/10 hover:text-white"
                                }`}
                                onClick={() => { setCurrentView("analytics"); setIsMobileMenuOpen(false); }}
                            >
                                <BarChart2 size={15} className={currentView === "analytics" ? "text-[color:var(--color-clinic-green)]" : "text-stone-400"} />
                                Analítica
                            </button>
                        )}
                    </nav>

                    {/* Buscador de pacientes */}
                    <div className="relative shrink-0">
                        <Search size={13} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-300/60" />
                        <input
                            type="search"
                            className="w-full rounded-[16px] border border-white/10 bg-white/10 py-2 pl-8 pr-3 text-sm text-white placeholder:text-stone-300/55 outline-none focus:border-white/30 focus:bg-white/15 transition"
                            placeholder="Buscar paciente..."
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setSidebarPage(0); }}
                        />
                    </div>

                    {/* Patient list con paginación */}
                    {(() => {
                        const SIDEBAR_PAGE_SIZE = 15;
                        const totalSidebarPages = Math.max(1, Math.ceil(filteredPatients.length / SIDEBAR_PAGE_SIZE));
                        const sidebarPatients = filteredPatients.slice(sidebarPage * SIDEBAR_PAGE_SIZE, (sidebarPage + 1) * SIDEBAR_PAGE_SIZE);
                        return (
                            <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto">
                                <div className="flex items-center justify-between px-1 pb-1">
                                    <p className="text-[10px] uppercase tracking-[0.14em] text-stone-300/60">
                                        Pacientes ({filteredPatients.length})
                                    </p>
                                    {totalSidebarPages > 1 && (
                                        <div className="flex items-center gap-1">
                                            <button
                                                disabled={sidebarPage === 0}
                                                onClick={() => setSidebarPage(p => p - 1)}
                                                className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-white/20 disabled:opacity-30"
                                            ><ChevronRight size={10} className="rotate-180" /></button>
                                            <span className="text-[10px] text-stone-300/60">{sidebarPage + 1}/{totalSidebarPages}</span>
                                            <button
                                                disabled={sidebarPage === totalSidebarPages - 1}
                                                onClick={() => setSidebarPage(p => p + 1)}
                                                className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-white/20 disabled:opacity-30"
                                            ><ChevronRight size={10} /></button>
                                        </div>
                                    )}
                                </div>
                                {sidebarPatients.map((patient) => (
                                    <article
                                        key={patient.paciente_id}
                                        draggable
                                        onDragStart={() => setDraggedPatientId(patient.paciente_id)}
                                        onDragEnd={() => setDraggedPatientId(null)}
                                    >
                                        <button
                                            className={`w-full rounded-[18px] border border-white/8 px-4 py-3 text-left transition hover:bg-white/12 hover:-translate-y-0.5 active:scale-[0.98] ${selectedPatientId === patient.paciente_id ? "bg-white/15 border-white/20" : "bg-white/6"}`}
                                            type="button"
                                            onClick={() => { openPatient(patient.paciente_id); setIsMobileMenuOpen(false); }}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <strong className="text-sm font-semibold leading-tight">
                                                    {patientName(patient.paciente_id, patient.sexo)}
                                                </strong>
                                                <span className="shrink-0 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                                                    {fmtNumber(patient.ietp)}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs text-stone-200/80 leading-snug">
                                                {patientFirstCondition(patient.paciente_id)}
                                            </p>
                                            <p className="mt-1.5 text-[11px] text-stone-300/55">
                                                {patient.edad} a · {humanize(patient.sexo)} · {humanize(patient.ruralidad)}
                                            </p>
                                        </button>
                                    </article>
                                ))}
                            </div>
                        );
                    })()}

                    {/* Doctor footer */}
                    <div className="grid gap-2 border-t border-white/10 pt-4">
                        <div className="flex items-center gap-3 rounded-[20px] border border-white/10 bg-white/8 px-4 py-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-[color:var(--color-clinic-green)]">
                                {DOCTOR.avatar}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">{DOCTOR.name}</p>
                                <p className="truncate text-xs text-stone-300/65">{DOCTOR.role}</p>
                            </div>
                            <button className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20" type="button" aria-label="Cerrar sesión" onClick={() => setShowLogoutConfirm(true)}>
                                <LogOut size={15} />
                            </button>
                        </div>
                        <button
                            type="button"
                            className="px-1 text-sm text-stone-300/60 underline decoration-stone-300/25 underline-offset-4 transition hover:text-stone-100 hover:decoration-stone-100/50 text-left"
                            onClick={() => { setCurrentView("terms"); setIsMobileMenuOpen(false); }}
                        >
                            Términos y condiciones de uso
                        </button>
                    </div>
                </aside>

                {/* Tab lateral para reabrir sidebar — solo desktop, integrado en el borde izquierdo */}
                {!isSidebarOpen && (
                    <button
                        className="fixed left-0 top-1/2 z-50 hidden -translate-y-1/2 lg:flex
                            flex-col items-center justify-center gap-1
                            bg-[color:var(--color-clinic-green)] text-white
                            rounded-r-[22px] py-5 px-1.5
                            shadow-[4px_0_24px_rgba(22,53,47,0.35)]
                            transition-all duration-200 hover:px-2.5 hover:shadow-[6px_0_28px_rgba(22,53,47,0.45)]
                            group"
                        type="button"
                        aria-label="Mostrar menú lateral"
                        onClick={() => setIsSidebarOpen(true)}
                    >
                        <ChevronsRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                    </button>
                )}

                <main className={`relative flex min-h-screen flex-col gap-6 overflow-hidden p-4 transition-[padding] lg:p-8 ${!isSidebarOpen ? "lg:pl-16" : ""}`}>
                    {/* Símbolo médico — detrás de todo, solo en home/patient */}
                    {!comparePatientId && currentView !== "analytics" && currentView !== "records" && (
                        <span aria-hidden="true"
                            className="pointer-events-none fixed right-[-3vw] top-1/2 -translate-y-1/2 select-none text-[480px] leading-none text-[color:var(--color-clinic-ink)] opacity-[0.03]"
                            style={{ fontFamily: "Georgia, serif", zIndex: -1 }}>⚕</span>
                    )}
                    {currentView !== "patient" && (
                    <header className="grid gap-4 md:flex md:items-start md:justify-between">
                        <div className="flex items-start gap-3">
                            <div>
                                <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">{currentMeta.eyebrow}</p>
                                <h1 className="mt-1 text-3xl font-semibold tracking-[-0.04em] md:text-4xl lg:text-5xl">{currentMeta.heading}</h1>
                                <p className="mt-2 max-w-2xl text-sm leading-6 text-[color:var(--color-clinic-soft)]">{currentMeta.description}</p>
                            </div>
                        </div>

                        {patients.length > 0 && currentView !== "analytics" && currentView !== "home" ? (
                            <div className="flex flex-col gap-3 md:items-end md:min-w-[280px]">
                                <div className="flex w-full flex-wrap gap-2 rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.92)] p-3 shadow-[var(--shadow-clinic)]">
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-xl bg-[color:var(--color-clinic-green)] px-4 py-2.5 text-sm font-medium text-white transition hover:-translate-y-0.5"
                                        onClick={() => setAreFiltersOpen((current) => !current)}
                                    >
                                        <Filter size={15} />
                                        <span className="hidden sm:inline">Filtros</span>
                                        <ChevronDown size={14} className={`transition ${areFiltersOpen ? "rotate-180" : ""}`} />
                                    </button>
                                    {currentView === "records" ? (
                                        <button
                                            className="inline-flex items-center gap-2 rounded-xl border border-[color:var(--color-clinic-border)] bg-white px-4 py-2.5 text-sm font-medium text-[color:var(--color-clinic-green)] transition hover:-translate-y-0.5"
                                            type="button"
                                            onClick={addComparisonSlot}
                                        >
                                            <Scale size={15} />
                                            <span className="hidden sm:inline">Anadir ventana</span>
                                        </button>
                                    ) : null}
                                </div>

                                {areFiltersOpen ? (
                                    <div className="grid grid-cols-2 gap-2 rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.96)] p-4 shadow-[var(--shadow-clinic)] w-full md:min-w-[380px]">
                                        {[
                                            { label: "Territorio", value: territorio, onChange: setTerritorio, options: territorios, all: "Todos" },
                                            { label: "Ruralidad", value: ruralidad, onChange: setRuralidad, options: ruralidades, all: "Todas" },
                                            { label: "Sexo", value: sexo, onChange: setSexo, options: sexos, all: "Todos" },
                                            { label: "Ruta", value: ruta, onChange: setRuta, options: rutas, all: "Todas", fmt: humanize }
                                        ].map(({ label, value, onChange, options, all, fmt }) => (
                                            <div key={label} className="col-span-2 sm:col-span-1">
                                                <label className="mb-1 block text-[10px] uppercase tracking-[0.1em] text-[color:var(--color-clinic-soft)]">{label}</label>
                                                <select
                                                    className="w-full rounded-xl border border-[color:var(--color-clinic-border)] bg-white px-3 py-2 text-sm outline-none"
                                                    value={value}
                                                    onChange={(e) => onChange(e.target.value)}
                                                >
                                                    <option value="todos">{all}</option>
                                                    {options.map((item) => <option key={item} value={item}>{fmt ? fmt(item) : item}</option>)}
                                                </select>
                                            </div>
                                        ))}
                                    </div>
                                ) : null}
                            </div>
                        ) : null}
                    </header>
                    )}

                    {loadError ? <div className="rounded-[20px] border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-800">{loadError}</div> : null}

                    {!loadError && patients.length === 0 ? (
                        <div className="rounded-[20px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] px-4 py-4 text-sm">
                            Cargando expedientes...
                        </div>
                    ) : null}

                    {!loadError && patients.length > 0 && currentView === "home" ? (
                        <HomeDashboard
                            patients={patients}
                            onOpenRecords={() => setCurrentView("records")}
                            onOpenPatient={openPatient}
                            reviewedPatients={reviewedPatients}
                            onToggleReviewed={toggleReviewed}
                            isConsultasOpen={isConsultasOpen}
                            setIsConsultasOpen={setIsConsultasOpen}
                            isPendientesOpen={isPendientesOpen}
                            setIsPendientesOpen={setIsPendientesOpen}
                        />
                    ) : null}

                    {!loadError && patients.length > 0 && currentView === "records" ? (
                        <section className="grid gap-6">
                            {filteredPatients.length === 0 ? (
                                <div className="rounded-[20px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] px-4 py-4 text-sm">
                                    No hay pacientes que coincidan con los filtros actuales.
                                </div>
                            ) : null}

                            <div className="grid gap-6 xl:grid-cols-2 2xl:grid-cols-3">
                                {slotsWithPatients.map((slot, index) => (
                                    <div
                                        key={slot.id}
                                        className={`grid gap-4 rounded-[30px] border border-dashed p-2 transition ${draggedPatientId ? "border-[color:var(--color-clinic-green)] bg-white/40" : "border-transparent"}`}
                                        onDragOver={(event) => event.preventDefault()}
                                        onDrop={(event) => {
                                            event.preventDefault();
                                            if (draggedPatientId) assignPatientToSlot(slot.id, draggedPatientId);
                                            setDraggedPatientId(null);
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-3 rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.92)] px-4 py-3 shadow-[var(--shadow-clinic)]">
                                            <div>
                                                <p className="text-[10px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Ventana {index + 1}</p>
                                                <p className="mt-0.5 text-sm text-[color:var(--color-clinic-soft)]">
                                                    {slot.patient ? `Paciente ${slot.patient.paciente_id}` : "Suelta un paciente aqui"}
                                                </p>
                                            </div>
                                            <button
                                                className="rounded-xl bg-[color:var(--color-clinic-green-soft)] px-3 py-1.5 text-xs font-medium transition hover:opacity-80 disabled:opacity-40"
                                                type="button"
                                                onClick={() => removeSlot(slot.id)}
                                                disabled={recordSlots.length === 1}
                                            >
                                                Cerrar
                                            </button>
                                        </div>

                                        {slot.patient ? (
                                            <PatientRecord
                                                patient={slot.patient}
                                                allPatients={patients}
                                                slotLabel={`Expediente ${index + 1}`}
                                                onOpenPatient={(patientId) => assignPatientToSlot(slot.id, patientId)}
                                            />
                                        ) : (
                                            <div className="rounded-[28px] border border-[color:var(--color-clinic-border)] bg-[rgba(255,250,244,0.92)] p-10 text-center shadow-[var(--shadow-clinic)]">
                                                <UserRound className="mx-auto text-[color:var(--color-clinic-soft)]" />
                                                <p className="mt-4 text-lg font-semibold">Sin expediente asignado</p>
                                                <p className="mt-2 text-sm text-[color:var(--color-clinic-soft)]">Arrastra un paciente desde el menu lateral y sueltalo en esta ventana.</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    ) : null}

                    {!loadError && patients.length > 0 && currentView === "analytics" ? (
                        <AnalyticsHub patients={filteredPatients} clusters={clusters} correlations={correlations} onOpenPatient={openPatient} />
                    ) : null}

                    {currentView === "terms" ? <TermsPage /> : null}

                    {currentView === "patient" && selectedPatient ? (() => {
                        const compareCount = (comparePatientId ? 1 : 0) + (comparePatientId2 ? 1 : 0);
                        const gridClass = compareCount === 0
                            ? ""
                            : compareCount === 1
                                ? "grid grid-cols-1 xl:grid-cols-2 gap-6"
                                : "grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6";
                        const canAcceptDrop = draggedPatientId && draggedPatientId !== selectedPatientId &&
                            draggedPatientId !== comparePatientId && draggedPatientId !== comparePatientId2 &&
                            compareCount < 2;
                        return (
                            <div
                                className="relative"
                                onDragOver={(e) => { if (canAcceptDrop) { e.preventDefault(); setIsDropTarget(true); } }}
                                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDropTarget(false); }}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    if (draggedPatientId && draggedPatientId !== selectedPatientId) {
                                        if (!comparePatientId) setComparePatientId(draggedPatientId);
                                        else if (!comparePatientId2 && draggedPatientId !== comparePatientId) setComparePatientId2(draggedPatientId);
                                    }
                                    setIsDropTarget(false);
                                }}
                            >
                                {/* Drop overlay */}
                                {isDropTarget && (
                                    <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
                                        <div className="rounded-3xl border-2 border-dashed border-[color:var(--color-clinic-green)] bg-[color:var(--color-clinic-green)]/10 px-10 py-8 text-center shadow-xl backdrop-blur-sm">
                                            <p className="text-xl font-bold text-[color:var(--color-clinic-green)]">Soltar para comparar</p>
                                            <p className="mt-1 text-sm text-[color:var(--color-clinic-soft)]">
                                                {compareCount === 0 ? "Se añadirá un 2.º perfil" : "Se añadirá un 3.er perfil"}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Comparison bar */}
                                {compareCount > 0 && (
                                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[color:var(--color-clinic-border)] bg-white px-4 py-2.5 shadow-sm">
                                        <p className="text-sm text-[color:var(--color-clinic-soft)]">
                                            <span className="font-semibold text-[color:var(--color-clinic-ink)]">Modo comparación</span>
                                            {" "}— {compareCount === 2 ? "3 perfiles activos" : "arrastra un 3.er paciente para comparar"}
                                        </p>
                                        <div className="flex gap-2">
                                            {comparePatientId2 && (
                                                <button
                                                    className="flex items-center gap-1.5 rounded-full border border-[color:var(--color-clinic-border)] px-3 py-1.5 text-xs font-medium text-[color:var(--color-clinic-soft)] transition hover:border-red-300 hover:text-red-600"
                                                    onClick={() => setComparePatientId2(null)}
                                                >
                                                    <X size={13} />3.er perfil
                                                </button>
                                            )}
                                            <button
                                                className="flex items-center gap-1.5 rounded-full border border-[color:var(--color-clinic-border)] px-3 py-1.5 text-xs font-medium text-[color:var(--color-clinic-soft)] transition hover:border-red-300 hover:text-red-600"
                                                onClick={() => { setComparePatientId(null); setComparePatientId2(null); }}
                                            >
                                                <X size={13} />Cerrar comparación
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Profiles grid */}
                                <div className={gridClass} key={selectedPatient.paciente_id}>
                                    <div className="animate-fade-slide">
                                    <PatientProfile
                                        patient={selectedPatient}
                                        allPatients={patients}
                                        onOpenPatient={(id) => { setSelectedPatientId(id); setComparePatientId(null); setComparePatientId2(null); setCurrentView("patient"); }}
                                        isReviewed={reviewedPatients.has(selectedPatient.paciente_id)}
                                        onToggleReviewed={() => toggleReviewed(selectedPatient.paciente_id)}
                                    />
                                    </div>
                                    {comparePatientId && (() => {
                                        const cp = patients.find((p) => p.paciente_id === comparePatientId);
                                        return cp ? (
                                            <div className="relative border-t border-[color:var(--color-clinic-border)] pt-6 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6">
                                                <PatientProfile patient={cp} allPatients={patients} onOpenPatient={(id) => setComparePatientId(id)} />
                                            </div>
                                        ) : null;
                                    })()}
                                    {comparePatientId2 && (() => {
                                        const cp2 = patients.find((p) => p.paciente_id === comparePatientId2);
                                        return cp2 ? (
                                            <div className="relative border-t border-[color:var(--color-clinic-border)] pt-6 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-6 2xl:border-l">
                                                <PatientProfile patient={cp2} allPatients={patients} onOpenPatient={(id) => setComparePatientId2(id)} />
                                            </div>
                                        ) : null;
                                    })()}
                                </div>
                            </div>
                        );
                    })() : null}
                </main>
            </div>
        </div>
    );
}
