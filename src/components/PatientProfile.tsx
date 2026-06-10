import {
    ChevronDown, ChevronUp, GripVertical, Pencil,
    Pill, Plus, Save, Stethoscope, Trash2, Users, X, RefreshCw,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
    generateAppointments, generateIntrinsicData, generateMedicalHistory,
    generateProcedureSteps, generateTSI, recomputeEquity,
    TABACO_OPTS, ALCOHOL_OPTS, ACTIVIDAD_OPTS,
    type Appointment, type MedicalCondition, type ProcedureStep, type IntrinsicData,
} from "../lib/mockData";
import { fmtNumber, humanize } from "../lib/format";
import { patientInitials, patientName } from "../lib/names";
import type { Patient } from "../types";

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
    patient: Patient;
    allPatients: Patient[];
    onOpenPatient: (id: string) => void;
    isReviewed?: boolean;
    onToggleReviewed?: () => void;
};

// ─── Constants ────────────────────────────────────────────────────────────────

const MEDICATION_CATALOG = [
    "AAS", "Alendronato", "Alprazolam", "Apixabán", "Atorvastatina",
    "Bisoprolol", "Calcio + Vitamina D3", "Carvedilol", "Clopidogrel",
    "Condroitín sulfato", "Diosmina/Hesperidina", "Doxazosina",
    "Empagliflozina", "Enalapril", "Espironolactona", "Fenofibrato",
    "Furosemida", "Ibuprofeno", "Insulina glargina", "Levotiroxina sódica",
    "Lisinopril", "Lorazepam", "Losartán", "Metformina", "Metoprolol",
    "Omeprazol", "Pantoprazol", "Paracetamol", "Ramipril", "Rivaroxabán",
    "Rosuvastatina", "Sacubitril/Valsartán", "Salbutamol",
    "Salmeterol/Fluticasona", "Sertralina", "Simvastatina",
    "Sitagliptina", "Tiotropio", "Tramadol", "Valsartán", "CPAP",
];

const FREQ_PRESETS = [
    "1 comp./24h (mañana)",
    "1 comp./24h (noche)",
    "1 comp./24h en ayunas",
    "1 comp./12h",
    "1 comp./8h",
    "1 comp./6h",
    "1 comp. semanal (en ayunas)",
    "Según necesidad (máx. 3×/sem)",
    "Durante todo el sueño nocturno",
];

const DOSE_UNITS = ["mg", "mcg", "g", "UI", "cm H₂O", "ml", "inhalación/es"];

const MONTHS_ES: Record<string, string> = {
    "ene.": "01", "feb.": "02", "mar.": "03", "abr.": "04",
    "may.": "05", "jun.": "06", "jul.": "07", "ago.": "08",
    "sep.": "09", "oct.": "10", "nov.": "11", "dic.": "12",
};

function parseSpanishDate(d: string): string {
    const p = d.trim().split(/\s+/);
    if (p.length === 3) return `${p[2]}-${MONTHS_ES[p[1]] ?? "01"}-${p[0].padStart(2, "0")}`;
    return "2026-01-01";
}
function formatISODate(iso: string): string {
    if (!iso) return "";
    return new Date(iso + "T12:00:00").toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}
function desdeToMonth(desde: string): string {
    const [mm, yyyy] = desde.split("/");
    return `${yyyy ?? "2020"}-${(mm ?? "01").padStart(2, "0")}`;
}
function monthToDesde(val: string): string {
    const [yyyy, mm] = val.split("-");
    return `${mm}/${yyyy}`;
}

const iCls = "w-full rounded-xl border border-[color:var(--color-clinic-border)] bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[color:var(--color-clinic-green)]";

// ─── StateBadge ───────────────────────────────────────────────────────────────

function StateBadge({ estado }: { estado: MedicalCondition["estado"] }) {
    const s = { activo: "bg-red-100 text-red-700", controlado: "bg-amber-100 text-amber-700", resuelto: "bg-emerald-100 text-emerald-700" };
    return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${s[estado]}`}>{estado}</span>;
}

// ─── MedSearch (custom autocomplete) ─────────────────────────────────────────

function MedSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const [open, setOpen] = useState(false);
    const filtered = MEDICATION_CATALOG.filter(m => m.toLowerCase().includes(value.toLowerCase())).slice(0, 8);
    return (
        <div className="relative">
            <input
                className={`${iCls} text-xs`}
                value={value}
                placeholder="Buscar medicamento…"
                onChange={(e) => { onChange(e.target.value); setOpen(true); }}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 150)}
            />
            {open && filtered.length > 0 && (
                <div className="absolute left-0 top-full z-50 mt-1 w-full rounded-xl border border-[color:var(--color-clinic-border)] bg-white shadow-xl overflow-hidden">
                    {filtered.map((m) => (
                        <button key={m} type="button" className="w-full px-3 py-2 text-left text-xs hover:bg-[rgba(22,53,47,0.06)]"
                            onMouseDown={(e) => { e.preventDefault(); onChange(m); setOpen(false); }}>
                            {m}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

// ─── DoseInput ────────────────────────────────────────────────────────────────

function DoseInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const match = value.match(/^([\d.,]+)\s*(.*)$/);
    const num = match?.[1] ?? "";
    const unit = match?.[2]?.trim() || "mg";
    return (
        <div className="flex gap-1">
            <input type="number" min={0} step={0.5} className={`${iCls} text-xs flex-1`}
                value={num} placeholder="0"
                onChange={(e) => onChange(`${e.target.value} ${unit}`)} />
            <select className="rounded-xl border border-[color:var(--color-clinic-border)] px-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[color:var(--color-clinic-green)]"
                value={unit}
                onChange={(e) => onChange(`${num} ${e.target.value}`)}>
                {DOSE_UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
        </div>
    );
}

// ─── FrequencyPicker ──────────────────────────────────────────────────────────

function FrequencyPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
    const isCustom = value !== "" && !FREQ_PRESETS.includes(value);
    return (
        <div className="grid gap-1">
            <select className={`${iCls} text-xs`}
                value={isCustom ? "__custom__" : value}
                onChange={(e) => { if (e.target.value !== "__custom__") onChange(e.target.value); }}>
                <option value="">Seleccionar pauta…</option>
                {FREQ_PRESETS.map((f) => <option key={f} value={f}>{f}</option>)}
                <option value="__custom__">Personalizado…</option>
            </select>
            {isCustom && (
                <input className={`${iCls} text-xs`} value={value} placeholder="Pauta personalizada"
                    onChange={(e) => onChange(e.target.value)} />
            )}
        </div>
    );
}

// ─── AppointmentModal ─────────────────────────────────────────────────────────

function AppointmentModal({ appt, isNew, conditionNames, onSave, onDelete, onClose }: {
    appt: Appointment; isNew?: boolean; conditionNames: string[];
    onSave: (a: Appointment) => void;
    onDelete?: () => void;
    onClose: () => void;
}) {
    const [draft, setDraft] = useState<Appointment>({
        ...appt,
        fecha: isNew ? new Date().toISOString().split("T")[0] : parseSpanishDate(appt.fecha),
    });
    const set = (k: keyof Appointment, v: string) => setDraft((d) => ({ ...d, [k]: v }));

    const content = (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={onClose}
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
        >
            <div className="w-full max-w-2xl rounded-[28px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.25)] p-8 grid gap-5 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold tracking-tight">{isNew ? "Nueva cita" : "Editar cita"}</h3>
                    <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100 transition"><X size={18} /></button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Fecha</label>
                        <input type="date" className={iCls} value={draft.fecha} onChange={(e) => set("fecha", e.target.value)} /></div>
                    <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Estado</label>
                        <select className={iCls} value={draft.estado} onChange={(e) => set("estado", e.target.value as Appointment["estado"])}>
                            <option value="completada">Completada</option>
                            <option value="pendiente">Pendiente</option>
                            <option value="cancelada">Cancelada</option>
                        </select></div>
                </div>

                <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Tipo de cita</label>
                    <input type="text" className={iCls} value={draft.tipo} onChange={(e) => set("tipo", e.target.value)} /></div>

                <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Médico</label>
                        <input type="text" className={iCls} value={draft.medico} onChange={(e) => set("medico", e.target.value)} /></div>
                    <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Especialidad</label>
                        <input type="text" className={iCls} value={draft.especialidad} onChange={(e) => set("especialidad", e.target.value)} /></div>
                </div>

                {conditionNames.length > 0 && (
                    <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Condición relacionada</label>
                        <select className={iCls} value={draft.condicion ?? ""} onChange={(e) => set("condicion", e.target.value)}>
                            <option value="">— Sin vincular —</option>
                            {conditionNames.map((n) => <option key={n} value={n}>{n}</option>)}
                        </select></div>
                )}

                <div><label className="block text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-1.5">Resultado / notas</label>
                    <textarea rows={4} className={`${iCls} resize-none`} value={draft.resultado} onChange={(e) => set("resultado", e.target.value)} /></div>

                <div className="flex gap-3">
                    {!isNew && onDelete && (
                        <button
                            className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-100"
                            onClick={() => { onDelete(); onClose(); }}
                        >
                            <Trash2 size={15} />Eliminar cita
                        </button>
                    )}
                    <button
                        className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[color:var(--color-clinic-green)] py-2.5 text-sm font-semibold text-white hover:opacity-90 transition"
                        onClick={() => { onSave({ ...draft, fecha: formatISODate(draft.fecha) }); onClose(); }}
                    >
                        <Save size={15} />{isNew ? "Crear cita" : "Guardar cambios"}
                    </button>
                </div>
            </div>
        </div>
    );

    return createPortal(content, document.body);
}

// ─── RiverFlow (read-only) ────────────────────────────────────────────────────

function RiverFlow({ steps }: { steps: ProcedureStep[] }) {
    if (!steps.length) return null;
    return (
        <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-clinic-soft)]">Seguimiento asistencial</p>
            <div className="overflow-x-auto pb-1" style={{ scrollbarWidth: "thin" }}>
                <div className="flex items-start min-w-max">
                    {steps.map((step, i) => (
                        <div key={i} className="flex items-start">
                            <div className="flex w-[72px] flex-col items-center gap-1.5">
                                <div className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-bold ${
                                    step.estado === "completado" ? "border-emerald-400 bg-emerald-400 text-white"
                                    : step.estado === "en_curso" ? "border-amber-400 bg-amber-400 text-white animate-pulse"
                                    : "border-slate-200 bg-white text-slate-300"
                                }`}>
                                    {step.estado === "completado" ? "✓" : step.estado === "en_curso" ? "●" : String(i + 1)}
                                </div>
                                <p className="w-16 text-center text-[10px] leading-tight text-[color:var(--color-clinic-soft)]">{step.nombre}</p>
                                {step.fecha && <p className="text-[9px] text-[color:var(--color-clinic-soft)]/50">{step.fecha}</p>}
                            </div>
                            {i < steps.length - 1 && (
                                <div className={`mt-3 h-[2px] w-5 shrink-0 ${
                                    step.estado === "completado" ? "bg-emerald-300"
                                    : step.estado === "en_curso" ? "bg-amber-300" : "bg-slate-100"
                                }`} />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─── EditableRiverFlow (with drag-reorder + status toggle) ───────────────────

const STEP_CYCLE: ProcedureStep["estado"][] = ["pendiente", "en_curso", "completado"];

function EditableRiverFlow({ steps, onChange }: { steps: ProcedureStep[]; onChange: (s: ProcedureStep[]) => void }) {
    const [dragIdx, setDragIdx] = useState<number | null>(null);
    const [overIdx, setOverIdx] = useState<number | null>(null);

    const cycleStatus = (i: number) => {
        const ns = [...steps];
        const cur = ns[i].estado;
        const next = STEP_CYCLE[(STEP_CYCLE.indexOf(cur) + 1) % STEP_CYCLE.length];
        ns[i] = { ...ns[i], estado: next };
        onChange(ns);
    };

    const drop = (target: number) => {
        if (dragIdx !== null && dragIdx !== target) {
            const ns = [...steps];
            const [moved] = ns.splice(dragIdx, 1);
            ns.splice(target, 0, moved);
            onChange(ns);
        }
        setDragIdx(null); setOverIdx(null);
    };

    return (
        <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-clinic-soft)]">
                Seguimiento asistencial
                <span className="ml-2 normal-case text-[10px] font-normal opacity-60">clic en el nodo para cambiar estado · arrastrar para reordenar</span>
            </p>
            <div className="overflow-x-auto pb-2" style={{ scrollbarWidth: "thin" }}>
                <div className="flex items-start min-w-max">
                    {steps.map((step, i) => (
                        <div key={i} className="flex items-start"
                            draggable
                            onDragStart={() => setDragIdx(i)}
                            onDragOver={(e) => { e.preventDefault(); setOverIdx(i); }}
                            onDrop={() => drop(i)}
                            onDragEnd={() => { setDragIdx(null); setOverIdx(null); }}>
                            <div className={`flex w-[80px] flex-col items-center gap-1 cursor-grab transition-opacity ${dragIdx === i ? "opacity-40" : ""} ${overIdx === i && dragIdx !== i ? "scale-105" : ""}`}>
                                <GripVertical size={12} className="text-slate-300 hover:text-slate-500" />
                                {/* Clickable node to cycle status */}
                                <button
                                    type="button"
                                    title="Clic para cambiar estado"
                                    className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-all hover:scale-110 ${
                                        step.estado === "completado" ? "border-emerald-400 bg-emerald-400 text-white"
                                        : step.estado === "en_curso" ? "border-amber-400 bg-amber-400 text-white"
                                        : "border-slate-200 bg-white text-slate-300 hover:border-slate-400"
                                    }`}
                                    onClick={() => cycleStatus(i)}
                                >
                                    {step.estado === "completado" ? "✓" : step.estado === "en_curso" ? "●" : String(i + 1)}
                                </button>
                                <input
                                    className="w-16 rounded border border-dashed border-slate-200 bg-transparent px-0.5 text-center text-[10px] leading-tight text-[color:var(--color-clinic-soft)] focus:outline-none focus:border-[color:var(--color-clinic-green)]"
                                    value={step.nombre}
                                    onChange={(e) => { const ns = [...steps]; ns[i] = { ...ns[i], nombre: e.target.value }; onChange(ns); }}
                                />
                                <button className="text-red-300 hover:text-red-500 transition" onClick={() => onChange(steps.filter((_, j) => j !== i))}>
                                    <Trash2 size={10} />
                                </button>
                            </div>
                            {i < steps.length - 1 && <div className="mt-[22px] h-[2px] w-4 shrink-0 bg-slate-100" />}
                        </div>
                    ))}
                    {/* Add step */}
                    <div className="flex items-start">
                        {steps.length > 0 && <div className="mt-[22px] h-[2px] w-4 shrink-0 bg-slate-100" />}
                        <div className="flex w-[80px] flex-col items-center gap-1">
                            <div className="h-3" />
                            <button className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dashed border-slate-300 text-slate-400 transition hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)]"
                                onClick={() => onChange([...steps, { nombre: "Nuevo paso", estado: "pendiente" }])}>
                                <Plus size={10} />
                            </button>
                            <p className="text-center text-[10px] text-slate-300">Añadir</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── ConditionItem ────────────────────────────────────────────────────────────

function ConditionItem({ cond, patientId, onSave, onDelete }: {
    cond: MedicalCondition; patientId: string;
    onSave: (updated: MedicalCondition) => void;
    onDelete?: () => void;
}) {
    const [open, setOpen] = useState(cond.estado === "activo");
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(cond);
    const [showAddMed, setShowAddMed] = useState(false);
    const [newMed, setNewMed] = useState({ nombre: "", dosis: "", frecuencia: "" });
    const baseSteps = useMemo(() => generateProcedureSteps(cond, patientId), [cond.nombre, patientId]);
    const [steps, setSteps] = useState<ProcedureStep[]>(baseSteps);

    useEffect(() => { setDraft(cond); setEditing(false); setSteps(generateProcedureSteps(cond, patientId)); }, [cond.nombre]);

    const borderColor = cond.estado === "activo" ? "border-l-red-400"
        : cond.estado === "controlado" ? "border-l-amber-400" : "border-l-emerald-400";

    const handleSave = () => { onSave(draft); setEditing(false); };
    const cur = editing ? draft : cond;

    return (
        <div className={`border-l-2 pl-5 py-1 ${borderColor}`}>
            {/* Header */}
            <div className="flex w-full items-start justify-between gap-3">
                <button type="button" className="flex flex-1 flex-wrap items-center gap-2 text-left" onClick={() => setOpen((v) => !v)}>
                    {editing
                        ? <input className="rounded-lg border border-[color:var(--color-clinic-border)] px-2 py-0.5 text-sm font-semibold focus:outline-none" value={draft.nombre} onClick={(e) => e.stopPropagation()} onChange={(e) => setDraft((d) => ({ ...d, nombre: e.target.value }))} />
                        : <span className="font-semibold text-[color:var(--color-clinic-ink)]">{cond.nombre}</span>
                    }
                    <span className="text-xs text-[color:var(--color-clinic-soft)]">{cond.cie10}</span>
                    {editing
                        ? <select className="rounded-lg border border-[color:var(--color-clinic-border)] px-2 py-0.5 text-xs focus:outline-none" value={draft.estado} onClick={(e) => e.stopPropagation()} onChange={(e) => setDraft((d) => ({ ...d, estado: e.target.value as MedicalCondition["estado"] }))}>
                            <option value="activo">activo</option><option value="controlado">controlado</option><option value="resuelto">resuelto</option>
                          </select>
                        : <StateBadge estado={cond.estado} />
                    }
                </button>
                <div className="flex shrink-0 items-center gap-2 text-xs text-[color:var(--color-clinic-soft)]">
                    {editing
                        ? <input type="month" className="rounded-lg border border-[color:var(--color-clinic-border)] px-2 py-0.5 text-xs focus:outline-none" value={desdeToMonth(draft.desde)} onChange={(e) => setDraft((d) => ({ ...d, desde: monthToDesde(e.target.value) }))} />
                        : <span>desde {cond.desde}</span>
                    }
                    {editing
                        ? <button className="flex items-center gap-1 rounded-full bg-[color:var(--color-clinic-green)] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90" onClick={handleSave}><Save size={11} />Guardar</button>
                        : <>
                            <button
                                className="flex items-center gap-1 rounded-full border border-[color:var(--color-clinic-border)] px-2 py-0.5 text-[11px] font-medium text-[color:var(--color-clinic-soft)] transition hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)] hover:bg-[rgba(22,53,47,0.05)]"
                                onClick={() => { setOpen(true); setEditing(true); }}>
                                <Pencil size={11} />Editar
                            </button>
                            {onDelete && (
                                <button
                                    className="flex items-center justify-center rounded-full border border-[color:var(--color-clinic-border)] p-0.5 text-[color:var(--color-clinic-soft)] transition hover:border-red-300 hover:text-red-500 hover:bg-red-50"
                                    title="Eliminar condición"
                                    onClick={onDelete}>
                                    <Trash2 size={12} />
                                </button>
                            )}
                          </>
                    }
                    <span className="cursor-pointer" onClick={() => setOpen((v) => !v)}>
                        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </span>
                </div>
            </div>

            {/* Expanded */}
            {open && (
                <div className="mt-3 grid gap-4">
                    {/* Descripción */}
                    <div>
                        {editing && <p className="mb-1 text-[11px] uppercase tracking-wide font-semibold text-[color:var(--color-clinic-soft)]">Descripción</p>}
                        {editing
                            ? <textarea rows={3} className={`${iCls} resize-none`} value={draft.descripcion} onChange={(e) => setDraft((d) => ({ ...d, descripcion: e.target.value }))} />
                            : <p className="text-sm leading-6 text-[color:var(--color-clinic-soft)]">{cond.descripcion}</p>
                        }
                    </div>

                    {/* Medicación */}
                    <div>
                        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-clinic-soft)]">
                            <Pill size={12} />Medicación prescrita
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                            {cur.medicacion.map((med, mi) => (
                                <div key={mi} className="relative rounded-xl bg-[rgba(22,53,47,0.05)] px-3 py-2.5">
                                    {editing ? (
                                        <div className="grid gap-1.5">
                                            <div className="flex gap-1 items-start">
                                                <div className="flex-1"><MedSearch value={med.nombre} onChange={(v) => { const m = [...draft.medicacion]; m[mi] = { ...m[mi], nombre: v }; setDraft((d) => ({ ...d, medicacion: m })); }} /></div>
                                                <button className="mt-1 text-red-400 hover:text-red-600" onClick={() => setDraft((d) => ({ ...d, medicacion: d.medicacion.filter((_, j) => j !== mi) }))}><Trash2 size={13} /></button>
                                            </div>
                                            <DoseInput value={med.dosis} onChange={(v) => { const m = [...draft.medicacion]; m[mi] = { ...m[mi], dosis: v }; setDraft((d) => ({ ...d, medicacion: m })); }} />
                                            <FrequencyPicker value={med.frecuencia} onChange={(v) => { const m = [...draft.medicacion]; m[mi] = { ...m[mi], frecuencia: v }; setDraft((d) => ({ ...d, medicacion: m })); }} />
                                        </div>
                                    ) : (
                                        <>
                                            <p className="font-semibold text-sm">{med.nombre} <span className="font-normal text-[color:var(--color-clinic-soft)]">{med.dosis}</span></p>
                                            <p className="mt-0.5 text-xs text-[color:var(--color-clinic-soft)]">{med.frecuencia}</p>
                                        </>
                                    )}
                                </div>
                            ))}
                            {editing && (
                                showAddMed ? (
                                    <div className="rounded-xl border border-dashed border-[color:var(--color-clinic-border)] px-3 py-2.5 grid gap-1.5">
                                        <MedSearch value={newMed.nombre} onChange={(v) => setNewMed((m) => ({ ...m, nombre: v }))} />
                                        <DoseInput value={newMed.dosis} onChange={(v) => setNewMed((m) => ({ ...m, dosis: v }))} />
                                        <FrequencyPicker value={newMed.frecuencia} onChange={(v) => setNewMed((m) => ({ ...m, frecuencia: v }))} />
                                        <div className="flex gap-2 mt-1">
                                            <button className="flex-1 rounded-xl bg-[color:var(--color-clinic-green)] py-1.5 text-xs font-semibold text-white"
                                                onClick={() => { if (newMed.nombre.trim()) { setDraft((d) => ({ ...d, medicacion: [...d.medicacion, newMed] })); setNewMed({ nombre: "", dosis: "", frecuencia: "" }); setShowAddMed(false); } }}>
                                                <Plus size={11} className="inline mr-0.5" />Añadir
                                            </button>
                                            <button className="rounded-xl px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100" onClick={() => setShowAddMed(false)}>Cancelar</button>
                                        </div>
                                    </div>
                                ) : (
                                    <button className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-[color:var(--color-clinic-border)] py-3 text-xs text-[color:var(--color-clinic-soft)] hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)]"
                                        onClick={() => setShowAddMed(true)}>
                                        <Plus size={13} />Añadir medicación
                                    </button>
                                )
                            )}
                        </div>
                    </div>

                    {/* Observaciones */}
                    <div>
                        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-clinic-soft)]">Observaciones clínicas</p>
                        {editing
                            ? <textarea rows={3} className={`${iCls} resize-none`} value={draft.observaciones} onChange={(e) => setDraft((d) => ({ ...d, observaciones: e.target.value }))} />
                            : <p className="text-sm leading-6 text-[color:var(--color-clinic-ink)]">{cond.observaciones}</p>
                        }
                    </div>

                    {/* Footer */}
                    {editing ? (
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div><p className="mb-1 text-[11px] uppercase tracking-wide font-semibold text-[color:var(--color-clinic-soft)]">Responsable</p>
                                <input className={iCls} value={draft.especialista} onChange={(e) => setDraft((d) => ({ ...d, especialista: e.target.value }))} /></div>
                            <div><p className="mb-1 text-[11px] uppercase tracking-wide font-semibold text-[color:var(--color-clinic-soft)]">Próxima revisión</p>
                                <input className={iCls} value={draft.proxima_revision} onChange={(e) => setDraft((d) => ({ ...d, proxima_revision: e.target.value }))} /></div>
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-6 text-xs text-[color:var(--color-clinic-soft)]">
                            <span><span className="font-semibold uppercase tracking-wide">Responsable</span>&nbsp;{cond.especialista}</span>
                            <span><span className="font-semibold uppercase tracking-wide">Próxima revisión</span>&nbsp;{cond.proxima_revision}</span>
                        </div>
                    )}

                    {/* River Flow */}
                    <div className="border-t border-[color:var(--color-clinic-border)] pt-3">
                        {editing ? <EditableRiverFlow steps={steps} onChange={setSteps} /> : <RiverFlow steps={steps} />}
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── AppointmentCard ──────────────────────────────────────────────────────────

function AppointmentCard({ appt, onEdit }: { appt: Appointment; onEdit: () => void }) {
    const stateStyle = {
        completada: "bg-emerald-100 text-emerald-700",
        pendiente: "bg-amber-100 text-amber-700",
        cancelada: "bg-red-100 text-red-700",
    };
    return (
        <div className="group rounded-[18px] border border-[color:var(--color-clinic-border)] bg-white px-4 py-4">
            <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${stateStyle[appt.estado]}`}>{appt.estado}</span>
                <div className="flex items-center gap-2">
                    <span className="text-xs text-[color:var(--color-clinic-soft)]">{appt.fecha}</span>
                    {/* Edit button: siempre visible, sutil */}
                    <button className="flex items-center gap-1 rounded-full border border-[color:var(--color-clinic-border)] px-2 py-0.5 text-[11px] text-[color:var(--color-clinic-soft)] transition hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)]"
                        onClick={onEdit}>
                        <Pencil size={10} />Editar
                    </button>
                </div>
            </div>
            <p className="mt-2 font-semibold text-sm leading-snug line-clamp-2">{appt.tipo}</p>
            {appt.condicion && (
                <span className="mt-1 inline-flex rounded-full bg-[color:var(--color-clinic-green-soft)] px-2 py-0.5 text-[10px] font-medium text-[color:var(--color-clinic-green)]">{appt.condicion}</span>
            )}
            <p className="mt-1 text-xs text-[color:var(--color-clinic-soft)] truncate">{appt.especialidad}</p>
            <p className="mt-0.5 text-xs text-[color:var(--color-clinic-soft)] truncate">{appt.medico}</p>
            <p className="mt-2.5 rounded-lg bg-[rgba(22,53,47,0.05)] px-2.5 py-2 text-xs leading-snug text-[color:var(--color-clinic-soft)] line-clamp-3">{appt.resultado}</p>
        </div>
    );
}

// ─── NewConditionModal ────────────────────────────────────────────────────────

function NewConditionModal({ onSave, onClose }: {
    onSave: (cond: MedicalCondition) => void;
    onClose: () => void;
}) {
    const [draft, setDraft] = useState<MedicalCondition>({
        nombre: "",
        cie10: "",
        estado: "activo",
        desde: new Date().toISOString().slice(0, 7).replace("-", "/"),
        descripcion: "",
        medicacion: [],
        observaciones: "",
        proxima_revision: "",
        especialista: "",
        organos: [],
    });

    const canSave = draft.nombre.trim().length > 0;

    function handleSave() {
        if (!canSave) return;
        onSave({ ...draft, desde: draft.desde || new Date().toISOString().slice(0, 7).replace("-", "/") });
        onClose();
    }

    const content = (
        <div
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
            onClick={onClose}>
            <div
                className="w-full max-w-lg rounded-[28px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.25)] p-8 animate-fade-slide"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-[color:var(--color-clinic-ink)]">Nueva condición médica</h2>
                    <button onClick={onClose} className="rounded-full p-1.5 hover:bg-[color:var(--color-clinic-green-soft)] text-[color:var(--color-clinic-soft)]">
                        <X size={18} />
                    </button>
                </div>

                <div className="grid gap-4">
                    {/* Nombre + CIE-10 */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Nombre *</label>
                            <input
                                autoFocus
                                className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)] focus:ring-2 focus:ring-[color:var(--color-clinic-green)]/10"
                                placeholder="Ej. Hipertensión arterial"
                                value={draft.nombre}
                                onChange={(e) => setDraft((d) => ({ ...d, nombre: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Código CIE-10</label>
                            <input
                                className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)] focus:ring-2 focus:ring-[color:var(--color-clinic-green)]/10"
                                placeholder="Ej. I10"
                                value={draft.cie10}
                                onChange={(e) => setDraft((d) => ({ ...d, cie10: e.target.value }))}
                            />
                        </div>
                    </div>

                    {/* Estado + Desde */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Estado</label>
                            <select
                                className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)]"
                                value={draft.estado}
                                onChange={(e) => setDraft((d) => ({ ...d, estado: e.target.value as MedicalCondition["estado"] }))}>
                                <option value="activo">Activo</option>
                                <option value="controlado">Controlado</option>
                                <option value="resuelto">Resuelto</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Desde</label>
                            <input
                                type="month"
                                className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)]"
                                value={desdeToMonth(draft.desde)}
                                onChange={(e) => setDraft((d) => ({ ...d, desde: monthToDesde(e.target.value) }))}
                            />
                        </div>
                    </div>

                    {/* Descripción */}
                    <div>
                        <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Descripción</label>
                        <textarea
                            rows={3}
                            className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)] focus:ring-2 focus:ring-[color:var(--color-clinic-green)]/10 resize-none"
                            placeholder="Notas clínicas sobre esta condición…"
                            value={draft.descripcion}
                            onChange={(e) => setDraft((d) => ({ ...d, descripcion: e.target.value }))}
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                    <button onClick={onClose}
                        className="rounded-[14px] border border-[color:var(--color-clinic-border)] px-5 py-2.5 text-sm font-medium text-[color:var(--color-clinic-soft)] transition hover:bg-[color:var(--color-clinic-green-soft)]">
                        Cancelar
                    </button>
                    <button onClick={handleSave} disabled={!canSave}
                        className="flex items-center gap-2 rounded-[14px] bg-[color:var(--color-clinic-green)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-40">
                        <Plus size={15} />Añadir condición
                    </button>
                </div>
            </div>
        </div>
    );
    return createPortal(content, document.body);
}

// ─── PatientDataEditModal ─────────────────────────────────────────────────────

type EditDraft = {
    ruralidad: string;
    nivel_educativo: string;
    vulnerabilidad_social: number;
    distancia_hospital_km: number;
    tiempo_desplazamiento_min: number;
    transporte_propio: string;
    cuidador_disponible: string;
    barrera_idiomatica: string;
    // intrinsic overrides
    tabaco: string;
    alcohol: string;
    actividadFisica: string;
    peso: number;
    talla: number;
};

function PatientDataEditModal({ patient, intrinsic, onSave, onClose }: {
    patient: Patient;
    intrinsic: IntrinsicData;
    onSave: (draft: EditDraft) => void;
    onClose: () => void;
}) {
    const [draft, setDraft] = useState<EditDraft>({
        ruralidad: patient.ruralidad,
        nivel_educativo: patient.nivel_educativo,
        vulnerabilidad_social: patient.vulnerabilidad_social,
        distancia_hospital_km: patient.distancia_hospital_km,
        tiempo_desplazamiento_min: patient.tiempo_desplazamiento_min,
        transporte_propio: patient.transporte_propio,
        cuidador_disponible: patient.cuidador_disponible,
        barrera_idiomatica: patient.barrera_idiomatica,
        tabaco: intrinsic.tabaco,
        alcohol: intrinsic.alcohol,
        actividadFisica: intrinsic.actividadFisica,
        peso: intrinsic.peso,
        talla: intrinsic.talla,
    });

    // Live preview of recalculated IET-P
    const preview = useMemo(() => recomputeEquity({ ...patient, ...draft }), [draft]);
    const deltaChange = preview.ietp - patient.ietp;

    const field = (label: string, node: React.ReactNode) => (
        <div>
            <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">{label}</label>
            {node}
        </div>
    );

    const sel = (val: string, opts: string[], onChange: (v: string) => void) => (
        <select
            value={val}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)]">
            {opts.map((o) => <option key={o} value={o}>{humanize(o)}</option>)}
        </select>
    );

    const tog = (val: string, yesVal: string, noVal: string, onChange: (v: string) => void) => {
        const isYes = val.toLowerCase() === "si" || val.toLowerCase() === "sí";
        return (
            <div className="flex rounded-[14px] border border-[color:var(--color-clinic-border)] overflow-hidden text-sm">
                <button type="button"
                    className={`flex-1 py-2.5 font-medium transition ${isYes ? "bg-[color:var(--color-clinic-green)] text-white" : "bg-white text-[color:var(--color-clinic-soft)] hover:bg-[color:var(--color-clinic-green-soft)]"}`}
                    onClick={() => onChange(yesVal)}>Sí</button>
                <button type="button"
                    className={`flex-1 py-2.5 font-medium transition ${!isYes ? "bg-[color:var(--color-clinic-green)] text-white" : "bg-white text-[color:var(--color-clinic-soft)] hover:bg-[color:var(--color-clinic-green-soft)]"}`}
                    onClick={() => onChange(noVal)}>No</button>
            </div>
        );
    };

    const numInput = (val: number, min: number, max: number, onChange: (v: number) => void, unit?: string) => (
        <div className="flex items-center gap-2">
            <input
                type="number" min={min} max={max} value={val}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2.5 text-sm outline-none focus:border-[color:var(--color-clinic-green)]"
            />
            {unit && <span className="shrink-0 text-sm text-[color:var(--color-clinic-soft)]">{unit}</span>}
        </div>
    );

    const content = (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
            onClick={onClose}>
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-white shadow-[0_32px_80px_rgba(0,0,0,0.25)] p-8 animate-fade-slide"
                onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-[color:var(--color-clinic-ink)]">Editar datos del paciente</h2>
                        <p className="text-xs text-[color:var(--color-clinic-soft)] mt-0.5">Los cambios recalculan el IET-P en tiempo real</p>
                    </div>
                    <button onClick={onClose} className="rounded-full p-1.5 hover:bg-[color:var(--color-clinic-green-soft)] text-[color:var(--color-clinic-soft)]">
                        <X size={18} />
                    </button>
                </div>

                {/* Live IET-P preview */}
                <div className="mb-6 flex items-center gap-4 rounded-[18px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-green-soft)] px-5 py-4">
                    <RefreshCw size={16} className="text-[color:var(--color-clinic-green)] shrink-0" />
                    <div className="flex-1 min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">IET-P recalculado</p>
                        <div className="flex items-baseline gap-3 mt-0.5">
                            <span className="text-2xl font-bold text-[color:var(--color-clinic-ink)]">{fmtNumber(preview.ietp)}</span>
                            <span className="text-sm text-[color:var(--color-clinic-soft)]">antes: {fmtNumber(patient.ietp)}</span>
                            {Math.abs(deltaChange) >= 0.1 && (
                                <span className={`text-sm font-semibold ${deltaChange > 0 ? "text-emerald-600" : "text-red-500"}`}>
                                    {deltaChange > 0 ? "+" : ""}{fmtNumber(deltaChange)}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Banda</p>
                        <p className="text-sm font-semibold text-[color:var(--color-clinic-ink)]">{humanize(preview.banda_ietp_descriptiva)}</p>
                    </div>
                </div>

                <div className="grid gap-6">
                    {/* ── Factores sociosanitarios ── */}
                    <div>
                        <p className="mb-3 text-[11px] uppercase tracking-[0.14em] font-semibold text-[color:var(--color-clinic-green)]">Factores que afectan al IET-P</p>
                        <div className="grid grid-cols-2 gap-4">
                            {field("Ruralidad", sel(draft.ruralidad, ["urbano", "periurbano", "rural", "rural_remoto"], (v) => setDraft(d => ({ ...d, ruralidad: v }))))}
                            {field("Nivel educativo", sel(draft.nivel_educativo, ["sin_estudios", "primaria", "secundaria", "universitario"], (v) => setDraft(d => ({ ...d, nivel_educativo: v }))))}
                            {field("Vulnerabilidad social (0–100)", numInput(draft.vulnerabilidad_social, 0, 100, (v) => setDraft(d => ({ ...d, vulnerabilidad_social: v }))))}
                            {field("Distancia al hospital", numInput(draft.distancia_hospital_km, 0, 300, (v) => setDraft(d => ({ ...d, distancia_hospital_km: v })), "km"))}
                            {field("Tiempo desplazamiento", numInput(draft.tiempo_desplazamiento_min, 0, 300, (v) => setDraft(d => ({ ...d, tiempo_desplazamiento_min: v })), "min"))}
                            {field("Transporte propio", tog(draft.transporte_propio, "SI", "NO", (v) => setDraft(d => ({ ...d, transporte_propio: v }))))}
                            {field("Cuidador disponible", tog(draft.cuidador_disponible, "SI", "NO", (v) => setDraft(d => ({ ...d, cuidador_disponible: v }))))}
                            {field("Barrera idiomática", tog(draft.barrera_idiomatica, "SI", "NO", (v) => setDraft(d => ({ ...d, barrera_idiomatica: v }))))}
                        </div>
                    </div>

                    {/* ── Hábitos clínicos ── */}
                    <div>
                        <p className="mb-3 text-[11px] uppercase tracking-[0.14em] font-semibold text-[color:var(--color-clinic-green)]">Hábitos y datos antropométricos</p>
                        <div className="grid grid-cols-2 gap-4">
                            {field("Tabaco", sel(draft.tabaco, TABACO_OPTS, (v) => setDraft(d => ({ ...d, tabaco: v }))))}
                            {field("Alcohol", sel(draft.alcohol, ALCOHOL_OPTS, (v) => setDraft(d => ({ ...d, alcohol: v }))))}
                            {field("Actividad física", sel(draft.actividadFisica, ACTIVIDAD_OPTS, (v) => setDraft(d => ({ ...d, actividadFisica: v }))))}
                            {field("Peso", numInput(draft.peso, 30, 200, (v) => setDraft(d => ({ ...d, peso: v })), "kg"))}
                            {field("Talla", numInput(draft.talla, 120, 220, (v) => setDraft(d => ({ ...d, talla: v })), "cm"))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 flex justify-end gap-3">
                    <button onClick={onClose}
                        className="rounded-[14px] border border-[color:var(--color-clinic-border)] px-5 py-2.5 text-sm font-medium text-[color:var(--color-clinic-soft)] transition hover:bg-[color:var(--color-clinic-green-soft)]">
                        Cancelar
                    </button>
                    <button onClick={() => { onSave(draft); onClose(); }}
                        className="flex items-center gap-2 rounded-[14px] bg-[color:var(--color-clinic-green)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
                        <Save size={15} />Guardar cambios
                    </button>
                </div>
            </div>
        </div>
    );
    return createPortal(content, document.body);
}

// ─── PatientProfile ───────────────────────────────────────────────────────────

export function PatientProfile({ patient, allPatients, onOpenPatient, isReviewed = false, onToggleReviewed }: Props) {
    const [showMoreData, setShowMoreData] = useState<boolean | "all">(false);
    const [showSimilar, setShowSimilar] = useState(false);
    const [editedHistory, setEditedHistory] = useState<MedicalCondition[]>(() => generateMedicalHistory(patient));
    const [editedAppts, setEditedAppts] = useState<Appointment[]>(() => generateAppointments(patient));
    const [editingApptIdx, setEditingApptIdx] = useState<number | null>(null);
    const [apptPage, setApptPage] = useState(0);
    const [showNewCondModal, setShowNewCondModal] = useState(false);
    const [showEditDataModal, setShowEditDataModal] = useState(false);
    // Overrides applied by the doctor when editing patient data
    const [editedPatient, setEditedPatient] = useState<Patient>(patient);
    const [editedIntrinsic, setEditedIntrinsic] = useState<IntrinsicData>(() => generateIntrinsicData(patient));
    const [dataEdited, setDataEdited] = useState(false);
    const APPTS_PER_PAGE = 4;

    useEffect(() => {
        setEditedHistory(generateMedicalHistory(patient));
        setEditedAppts(generateAppointments(patient));
        setEditedPatient(patient);
        setEditedIntrinsic(generateIntrinsicData(patient));
        setDataEdited(false);
        setShowMoreData(false); setShowSimilar(false); setEditingApptIdx(null); setApptPage(0);
    }, [patient.paciente_id]);

    // Use editedPatient for all equity-related display; original patient for identity fields
    const ep = editedPatient;

    const name = useMemo(() => patientName(patient.paciente_id, patient.sexo), [patient]);
    const initials = useMemo(() => patientInitials(name), [name]);
    const tsi = useMemo(() => generateTSI(patient.paciente_id), [patient]);
    const similar = useMemo(() => {
        const ids = patient.pacientes_similares_top5.split("|").filter(Boolean);
        return allPatients.filter((p) => ids.includes(p.paciente_id)).slice(0, 4);
    }, [patient, allPatients]);

    const activeConditions = editedHistory.filter((c) => c.estado === "activo");
    const conditionNames = editedHistory.map((c) => c.nombre);
    const isFemale = patient.sexo.toUpperCase().includes("MUJ");
    const avatarBg = isFemale ? "bg-[#c0d8f0]" : "bg-[color:var(--color-clinic-green-soft)]";
    const avatarText = isFemale ? "text-[#3a5a7c]" : "text-[color:var(--color-clinic-green)]";

    const seed = parseInt(patient.paciente_id, 10) || 1;
    const birthDate = `${String(1 + (seed % 28)).padStart(2, "0")}/${String(1 + (seed % 12)).padStart(2, "0")}/${2026 - patient.edad}`;

    const { grupoSanguineo, alergias, estadoCognitivo, dependencia, antecedentsFamiliares, nMedicamentosActivos } = editedIntrinsic;
    const { peso, talla, tabaco, alcohol, actividadFisica } = editedIntrinsic;
    const imc = Math.round((peso / Math.pow(talla / 100, 2)) * 10) / 10;

    // 6 datos primarios más importantes (siempre visibles)
    const primaryData = [
        { label: "Fecha de nacimiento", value: `${birthDate} · ${patient.edad} años` },
        { label: "Sexo", value: humanize(patient.sexo) },
        { label: "Grupo sanguíneo", value: grupoSanguineo, bold: true },
        { label: "Peso · Talla · IMC", value: `${peso} kg · ${talla} cm · ${imc}` },
        { label: "Tabaco", value: tabaco },
        { label: "Medicamentos activos", value: `${nMedicamentosActivos} fármacos` },
    ];
    // Datos ampliados (tras "ver más")
    const moreData = [
        { label: "Estado cognitivo", value: estadoCognitivo },
        { label: "Dependencia funcional", value: dependencia },
        { label: "Actividad física", value: actividadFisica },
        { label: "Consumo de alcohol", value: alcohol },
        { label: "Territorio", value: ep.territorio },
        { label: "Tipo de zona", value: humanize(ep.ruralidad) },
    ];
    // Datos sociosanitarios (segunda expansión)
    const extraData = [
        { label: "Nivel educativo", value: humanize(ep.nivel_educativo) },
        { label: "Centro de referencia", value: humanize(ep.centro) },
        { label: "Cuidador disponible", value: ep.cuidador_disponible.toUpperCase() === "SI" ? "Sí" : "No" },
        { label: "Transporte propio", value: ep.transporte_propio.toUpperCase() === "SI" ? "Sí" : "No" },
        { label: "Barrera idiomática", value: ep.barrera_idiomatica.toUpperCase() === "SI" ? "Sí" : "No" },
        { label: "Distancia al hospital", value: `${fmtNumber(ep.distancia_hospital_km)} km` },
        { label: "Tiempo desplazamiento", value: `${fmtNumber(ep.tiempo_desplazamiento_min)} min` },
        { label: "Vulnerabilidad social", value: `${fmtNumber(ep.vulnerabilidad_social)} (${humanize(ep.banda_vulnerabilidad)})` },
        { label: "Nº barreras de acceso", value: String(ep.n_barreras_acceso) },
    ];

    const newApptTemplate: Appointment = { fecha: "", tipo: "", medico: "", especialidad: "", resultado: "", estado: "pendiente" };

    return (
        <>
            {showNewCondModal && (
                <NewConditionModal
                    onSave={(cond) => setEditedHistory((h) => [cond, ...h])}
                    onClose={() => setShowNewCondModal(false)}
                />
            )}

            {showEditDataModal && (
                <PatientDataEditModal
                    patient={ep}
                    intrinsic={editedIntrinsic}
                    onSave={(draft) => {
                        const merged: Patient = { ...ep, ...draft };
                        setEditedPatient(recomputeEquity(merged));
                        setEditedIntrinsic((prev) => ({
                            ...prev,
                            tabaco: draft.tabaco,
                            alcohol: draft.alcohol,
                            actividadFisica: draft.actividadFisica,
                            peso: draft.peso,
                            talla: draft.talla,
                            imc: Math.round((draft.peso / Math.pow(draft.talla / 100, 2)) * 10) / 10,
                        }));
                        setDataEdited(true);
                    }}
                    onClose={() => setShowEditDataModal(false)}
                />
            )}

            {editingApptIdx !== null && (
                <AppointmentModal
                    appt={editingApptIdx === -1 ? newApptTemplate : editedAppts[editingApptIdx]}
                    isNew={editingApptIdx === -1}
                    conditionNames={conditionNames}
                    onSave={(updated) => {
                        if (editingApptIdx === -1) { setEditedAppts((a) => [updated, ...a]); setApptPage(0); }
                        else setEditedAppts((a) => a.map((x, i) => i === editingApptIdx ? updated : x));
                    }}
                    onDelete={editingApptIdx !== -1 ? () => {
                        const idx = editingApptIdx!;
                        setEditedAppts((a) => a.filter((_, i) => i !== idx));
                        setApptPage(0);
                    } : undefined}
                    onClose={() => setEditingApptIdx(null)}
                />
            )}

            <div className="grid gap-10">
                <div className="grid gap-10 min-w-0">

                    {/* ── HERO ──────────────────────────────────────────────── */}
                    <section className="flex flex-wrap items-start gap-5">
                        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-xl font-bold ${avatarBg} ${avatarText}`}>{initials}</div>
                        <div className="min-w-0 flex-1">
                            <h1 className="text-3xl font-bold tracking-tight text-[color:var(--color-clinic-ink)] md:text-4xl">{name}</h1>
                            <p className="mt-1.5 text-base font-medium text-[color:var(--color-clinic-soft)]">{editedHistory.map((c) => c.nombre).join(" · ")}</p>
                            <p className="mt-1 font-mono text-xs text-[color:var(--color-clinic-soft)]/60">TSI {tsi}</p>
                            {activeConditions.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                    {activeConditions.map((c) => (
                                        <span key={c.nombre} className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700 ring-1 ring-red-200">
                                            <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />{c.nombre}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                        {/* Right: similares + prioridad + ietp */}
                        <div className="flex items-center gap-4 shrink-0">
                            {similar.length > 0 && (
                                <>
                                    <button className="flex flex-col items-center gap-0.5 text-center transition hover:opacity-80" onClick={() => setShowSimilar((v) => !v)}>
                                        <span className="text-2xl font-bold text-[color:var(--color-clinic-green)]">{similar.length}</span>
                                        <div className="flex items-center gap-1">
                                            <Users size={11} className="text-[color:var(--color-clinic-soft)]" />
                                            <span className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">Similares</span>
                                            <ChevronDown size={11} className={`text-[color:var(--color-clinic-soft)] transition-transform duration-200 ${showSimilar ? "rotate-180" : ""}`} />
                                        </div>
                                    </button>
                                    <div className="h-10 w-px bg-[color:var(--color-clinic-border)]" />
                                </>
                            )}
                            <div className="text-center">
                                <p className="text-2xl font-bold text-[color:var(--color-clinic-green)]">#{ep.rank_ietp}</p>
                                <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">Prioridad</p>
                            </div>
                            <div className="text-center">
                                <p className="text-2xl font-bold">{fmtNumber(ep.ietp)}</p>
                                <div className="flex items-center gap-1">
                                    <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">IET-P</p>
                                    {dataEdited && (
                                        <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-emerald-700">edit.</span>
                                    )}
                                </div>
                            </div>
                            <div className="h-10 w-px bg-[color:var(--color-clinic-border)]" />
                            <button
                                type="button"
                                onClick={() => setShowEditDataModal(true)}
                                className="flex flex-col items-center gap-1 rounded-[14px] border border-[color:var(--color-clinic-border)] bg-white px-3 py-2 text-center transition hover:-translate-y-0.5 hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)] text-[color:var(--color-clinic-soft)]">
                                <Pencil size={16} />
                                <span className="text-[10px] uppercase tracking-wide">Editar</span>
                            </button>
                            {onToggleReviewed && (
                                <>
                                    <div className="h-10 w-px bg-[color:var(--color-clinic-border)]" />
                                    <button
                                        type="button"
                                        onClick={onToggleReviewed}
                                        className={`flex flex-col items-center gap-1 rounded-[14px] border px-3 py-2 text-center transition hover:-translate-y-0.5 ${
                                            isReviewed
                                                ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                                : "border-[color:var(--color-clinic-border)] bg-white text-[color:var(--color-clinic-soft)] hover:border-emerald-300 hover:text-emerald-600"
                                        }`}
                                    >
                                        <span className="text-xl font-bold">{isReviewed ? "✓" : "○"}</span>
                                        <span className="text-[10px] uppercase tracking-wide">{isReviewed ? "Revisado" : "Revisar"}</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </section>

                    {/* Similares expandible */}
                    {showSimilar && similar.length > 0 && (
                        <section className="-mt-4">
                            <div className="grid gap-3 sm:grid-cols-2">
                                {similar.map((p) => (
                                    <button key={p.paciente_id} type="button"
                                        className="grid gap-1 rounded-[18px] border border-[color:var(--color-clinic-border)] bg-white px-4 py-4 text-left transition hover:-translate-y-0.5 hover:border-[color:var(--color-clinic-green)] shadow-[var(--shadow-clinic)]"
                                        onClick={() => onOpenPatient(p.paciente_id)}>
                                        <strong className="text-sm">{patientName(p.paciente_id, p.sexo)}</strong>
                                        <span className="text-xs text-[color:var(--color-clinic-soft)]">{humanize(p.cluster_label_descriptivo)}</span>
                                        <div className="mt-1 flex gap-3 text-xs text-[color:var(--color-clinic-soft)]">
                                            <span>IET-P {fmtNumber(p.ietp)}</span><span>#{p.rank_ietp}</span><span>{p.edad} a.</span>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    {ep.cambio_ruta_por_equidad && (
                        <div className="-mt-4"><span className="rounded-full border border-amber-300 bg-amber-50 px-4 py-1.5 text-sm text-amber-800">Ruta ajustada por corrector de equidad</span></div>
                    )}

                    {/* ── DATOS DEL PACIENTE ────────────────────────────────── */}
                    <section className="pt-2">
                        <div className="flex items-start gap-4">
                            {/* Columna principal */}
                            <div className="flex-1 min-w-0">
                        <h2 className="text-lg font-bold tracking-tight text-[color:var(--color-clinic-ink)]">Datos del paciente</h2>

                        {/* 6 datos primarios */}
                        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-3">
                            {primaryData.map((item) => (
                                <div key={item.label}>
                                    <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">{item.label}</p>
                                    <p className={`mt-0.5 text-[color:var(--color-clinic-ink)] ${(item as { bold?: boolean }).bold ? "text-lg font-bold" : "font-semibold"}`}>{item.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Nivel 2: datos clínicos ampliados */}
                        {showMoreData && (
                            <>
                                <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-3">
                                    {moreData.map((item) => (
                                        <div key={item.label}>
                                            <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">{item.label}</p>
                                            <p className="mt-0.5 font-semibold text-[color:var(--color-clinic-ink)]">{item.value}</p>
                                        </div>
                                    ))}
                                    {/* Antecedentes familiares — tags */}
                                    <div className="col-span-2 md:col-span-3">
                                        <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">Antecedentes familiares</p>
                                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                                            {antecedentsFamiliares.map((a) => (
                                                <span key={a} className="rounded-full bg-[color:var(--color-clinic-green-soft)] px-2.5 py-0.5 text-xs font-medium text-[color:var(--color-clinic-green)]">{a}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* Nivel 3: datos sociosanitarios */}
                        {showMoreData === "all" && (
                            <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-3">
                                {extraData.map((item) => (
                                    <div key={item.label}>
                                        <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)]">{item.label}</p>
                                        <p className="mt-0.5 font-semibold text-[color:var(--color-clinic-ink)]">{item.value}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Expandir / Contraer */}
                        <div className="mt-5 flex flex-wrap gap-3">
                            <button type="button"
                                className="inline-flex items-center gap-1.5 text-sm text-[color:var(--color-clinic-green)] underline underline-offset-4 decoration-[color:var(--color-clinic-green)]/40 hover:decoration-[color:var(--color-clinic-green)]"
                                onClick={() => setShowMoreData((v) => v === false ? true : false)}>
                                {showMoreData !== false ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                {showMoreData !== false ? "Ocultar datos clínicos" : "Ver más datos clínicos"}
                            </button>
                            {showMoreData !== false && (
                                <button type="button"
                                    className="inline-flex items-center gap-1.5 text-sm text-[color:var(--color-clinic-soft)] underline underline-offset-4 decoration-[color:var(--color-clinic-soft)]/30 hover:text-[color:var(--color-clinic-green)] hover:decoration-[color:var(--color-clinic-green)]"
                                    onClick={() => setShowMoreData((v) => v === "all" ? true : "all")}>
                                    {showMoreData === "all" ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                    {showMoreData === "all" ? "Ocultar datos sociosanitarios" : "Ver datos sociosanitarios"}
                                </button>
                            )}
                        </div>
                            </div>{/* fin columna principal */}

                            {/* Alergias — columna derecha */}
                            <div className="shrink-0 w-40 hidden sm:block">
                                <p className="text-[11px] uppercase tracking-wide text-[color:var(--color-clinic-soft)] mb-2">Alergias</p>
                                <div className="flex flex-col gap-1.5">
                                    {alergias.map((a) => (
                                        <span key={a} className={`rounded-2xl px-2.5 py-1.5 text-xs font-medium text-center leading-tight ${
                                            a === "Ninguna conocida"
                                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                                                : "bg-red-50 text-red-700 ring-1 ring-red-200"
                                        }`}>
                                            {a === "Ninguna conocida" ? "✓ Sin alergias" : `⚠ ${a}`}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            {/* Alergias mobile: inline bajo el título */}
                            <div className="sm:hidden w-full flex flex-wrap gap-1.5 mt-3">
                                {alergias.map((a) => (
                                    <span key={a} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${a === "Ninguna conocida" ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-red-50 text-red-700 ring-1 ring-red-200"}`}>
                                        {a === "Ninguna conocida" ? "✓ Sin alergias" : `⚠ ${a}`}
                                    </span>
                                ))}
                            </div>
                        </div>{/* fin flex wrapper */}
                    </section>

                    {/* ── CITAS ─────────────────────────────────────────────── */}
                    <section className="border-t border-[color:var(--color-clinic-border)] pt-8">
                        {(() => {
                            const totalApptPages = Math.max(1, Math.ceil(editedAppts.length / APPTS_PER_PAGE));
                            const pageAppts = editedAppts.slice(apptPage * APPTS_PER_PAGE, (apptPage + 1) * APPTS_PER_PAGE);
                            return (
                                <>
                                    <div className="flex items-center justify-between gap-2 mb-4">
                                        <div className="flex items-center gap-2">
                                            <Stethoscope size={18} className="text-[color:var(--color-clinic-green)]" />
                                            <h2 className="text-lg font-bold tracking-tight text-[color:var(--color-clinic-ink)]">
                                                Citas
                                                <span className="ml-2 text-sm font-normal text-[color:var(--color-clinic-soft)]">({editedAppts.length})</span>
                                            </h2>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {totalApptPages > 1 && (
                                                <div className="flex items-center gap-1 text-xs text-[color:var(--color-clinic-soft)]">
                                                    <button disabled={apptPage === 0} onClick={() => setApptPage(p => p - 1)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[color:var(--color-clinic-border)] transition hover:bg-[color:var(--color-clinic-green-soft)] disabled:opacity-30">
                                                        <ChevronDown size={12} className="rotate-90" />
                                                    </button>
                                                    <span className="px-1">{apptPage + 1}/{totalApptPages}</span>
                                                    <button disabled={apptPage === totalApptPages - 1} onClick={() => setApptPage(p => p + 1)}
                                                        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[color:var(--color-clinic-border)] transition hover:bg-[color:var(--color-clinic-green-soft)] disabled:opacity-30">
                                                        <ChevronDown size={12} className="-rotate-90" />
                                                    </button>
                                                </div>
                                            )}
                                            <button className="flex items-center gap-1.5 rounded-2xl border border-[color:var(--color-clinic-border)] bg-white px-3 py-1.5 text-xs font-medium text-[color:var(--color-clinic-soft)] transition hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)]"
                                                onClick={() => setEditingApptIdx(-1)}>
                                                <Plus size={13} />Nueva cita
                                            </button>
                                        </div>
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {pageAppts.map((appt, i) => {
                                            const realIdx = apptPage * APPTS_PER_PAGE + i;
                                            return <AppointmentCard key={realIdx} appt={appt} onEdit={() => setEditingApptIdx(realIdx)} />;
                                        })}
                                    </div>
                                </>
                            );
                        })()}
                    </section>

                    {/* ── HISTORIAL MÉDICO ──────────────────────────────────── */}
                    <section className="border-t border-[color:var(--color-clinic-border)] pt-8">
                        <div className="flex items-center justify-between gap-2 mb-5">
                            <h2 className="text-lg font-bold tracking-tight text-[color:var(--color-clinic-ink)]">Historial médico</h2>
                            <button
                                className="flex items-center gap-1.5 rounded-2xl border border-[color:var(--color-clinic-border)] bg-white px-3 py-1.5 text-xs font-medium text-[color:var(--color-clinic-soft)] transition hover:border-[color:var(--color-clinic-green)] hover:text-[color:var(--color-clinic-green)]"
                                onClick={() => setShowNewCondModal(true)}>
                                <Plus size={13} />Nueva condición
                            </button>
                        </div>
                        <div className="grid gap-5">
                            {editedHistory.map((cond, i) => (
                                <ConditionItem key={cond.nombre + i} cond={cond} patientId={patient.paciente_id}
                                    onSave={(updated) => setEditedHistory((h) => h.map((x, j) => j === i ? updated : x))}
                                    onDelete={() => setEditedHistory((h) => h.filter((_, j) => j !== i))} />
                            ))}
                            {editedHistory.length === 0 && (
                                <p className="text-sm text-[color:var(--color-clinic-soft)] italic">Sin condiciones registradas.</p>
                            )}
                        </div>
                    </section>

                    {/* ── FOOTER ────────────────────────────────────────────── */}
                    <footer className="border-t border-[color:var(--color-clinic-border)] pt-8 pb-2">
                        <div className="flex flex-wrap items-start justify-between gap-6">
                            <div>
                                <p className="text-sm font-semibold text-[color:var(--color-clinic-soft)]/70">Sistema de Evaluación Integrada de Trayectorias del Paciente</p>
                                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[color:var(--color-clinic-soft)]/50">
                                    Herramienta de apoyo a la decisión clínica. Los datos del índice IET-P son orientativos y no sustituyen el juicio clínico ni la decisión médica individualizada. Uso exclusivo del personal sanitario autorizado.
                                </p>
                            </div>
                            <div className="text-right text-xs text-[color:var(--color-clinic-soft)]/40">
                                <p className="font-semibold">Equidad 4.0</p>
                                <p>Hospital Universitario La Paz · Madrid</p>
                                <p className="mt-1">v2.1 · 2026</p>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        </>
    );
}
