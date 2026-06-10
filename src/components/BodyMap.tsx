import type { MedicalCondition, OrganId } from "../lib/mockData";

interface Props {
    conditions: MedicalCondition[];
}

// Colores por estado
function organColor(active: boolean, estado: MedicalCondition["estado"]): { fill: string; stroke: string; opacity: number } {
    if (!active) return { fill: "rgba(100,160,210,0.12)", stroke: "rgba(100,160,210,0.3)", opacity: 1 };
    if (estado === "activo") return { fill: "rgba(220,50,50,0.55)", stroke: "rgba(200,30,30,0.8)", opacity: 1 };
    if (estado === "controlado") return { fill: "rgba(230,140,20,0.50)", stroke: "rgba(200,110,10,0.75)", opacity: 1 };
    return { fill: "rgba(34,140,80,0.40)", stroke: "rgba(20,110,60,0.65)", opacity: 1 };
}

function OrganEllipse({
    cx, cy, rx, ry,
    id, activeCondition
}: {
    cx: number; cy: number; rx: number; ry: number;
    id: OrganId; activeCondition?: MedicalCondition;
}) {
    const active = !!activeCondition;
    const { fill, stroke } = organColor(active, activeCondition?.estado ?? "resuelto");
    return (
        <ellipse
            cx={cx} cy={cy} rx={rx} ry={ry}
            fill={fill}
            stroke={stroke}
            strokeWidth={active ? 1.5 : 1}
            className={active && activeCondition?.estado === "activo" ? "animate-pulse" : ""}
        >
            {active && <title>{activeCondition!.nombre}</title>}
        </ellipse>
    );
}

export function BodyMap({ conditions }: Props) {
    // Construir mapa de órgano → condición activa (priorizar "activo" > "controlado")
    const organMap = new Map<OrganId, MedicalCondition>();
    const priority: Record<MedicalCondition["estado"], number> = { activo: 3, controlado: 2, resuelto: 1 };

    for (const cond of conditions) {
        for (const organ of cond.organos) {
            const existing = organMap.get(organ);
            if (!existing || priority[cond.estado] > priority[existing.estado]) {
                organMap.set(organ, cond);
            }
        }
    }

    const g = (id: OrganId) => organMap.get(id);

    // Colores base cuerpo
    const bodyFill = "rgba(80,130,180,0.08)";
    const bodyStroke = "rgba(80,140,200,0.35)";

    return (
        <div className="flex flex-col items-center gap-3">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[color:var(--color-clinic-soft)]">Mapa corporal</p>

            <svg viewBox="0 0 180 440" className="w-full max-w-[200px]" fill="none">
                {/* ── Silueta corporal ───────────────────────────────────────── */}
                {/* Cabeza */}
                <circle cx="90" cy="30" r="26" fill={bodyFill} stroke={bodyStroke} strokeWidth="1.2" />
                {/* Cuello */}
                <rect x="81" y="56" width="18" height="16" rx="4" fill={bodyFill} stroke={bodyStroke} strokeWidth="1" />
                {/* Torso */}
                <path
                    d="M52 72 C38 76 26 96 24 128 L22 230 Q22 250 48 254 L132 254 Q158 250 158 230 L156 128 C154 96 142 76 128 72 Z"
                    fill={bodyFill} stroke={bodyStroke} strokeWidth="1.2"
                />
                {/* Brazo izq. */}
                <path d="M52 76 L28 88 L16 190 Q14 206 26 208 L40 208 Q52 206 54 192 L58 96" fill={bodyFill} stroke={bodyStroke} strokeWidth="1" />
                {/* Brazo der. */}
                <path d="M128 76 L152 88 L164 190 Q166 206 154 208 L140 208 Q128 206 126 192 L122 96" fill={bodyFill} stroke={bodyStroke} strokeWidth="1" />
                {/* Pierna izq. */}
                <path d="M65 254 L58 360 Q56 384 68 386 L84 386 Q94 384 94 360 L92 254" fill={bodyFill} stroke={bodyStroke} strokeWidth="1" />
                {/* Pierna der. */}
                <path d="M115 254 L122 360 Q124 384 112 386 L96 386 Q86 384 86 360 L88 254" fill={bodyFill} stroke={bodyStroke} strokeWidth="1" />

                {/* ── Columna (fondo, muy sutil) ─────────────────────────────── */}
                {g("spine") ? (
                    <rect x="87" y="72" width="6" height="180" rx="3"
                        fill={organColor(true, g("spine")!.estado).fill}
                        stroke={organColor(true, g("spine")!.estado).stroke}
                        strokeWidth="1"
                        className={g("spine")!.estado === "activo" ? "animate-pulse" : ""}
                    />
                ) : (
                    <rect x="87" y="72" width="6" height="180" rx="3" fill="rgba(80,130,180,0.08)" />
                )}

                {/* ── Cerebro ────────────────────────────────────────────────── */}
                <OrganEllipse cx={90} cy={25} rx={18} ry={16} id="brain" activeCondition={g("brain")} />

                {/* ── Tiroides ───────────────────────────────────────────────── */}
                <OrganEllipse cx={90} cy={63} rx={9} ry={5} id="thyroid" activeCondition={g("thyroid")} />

                {/* ── Pulmón izq. ────────────────────────────────────────────── */}
                <OrganEllipse cx={68} cy={120} rx={18} ry={30} id="lungs" activeCondition={g("lungs")} />
                {/* ── Pulmón der. ────────────────────────────────────────────── */}
                <OrganEllipse cx={112} cy={120} rx={18} ry={30} id="lungs" activeCondition={g("lungs")} />

                {/* ── Corazón ────────────────────────────────────────────────── */}
                <OrganEllipse cx={78} cy={118} rx={14} ry={16} id="heart" activeCondition={g("heart")} />

                {/* ── Estómago ───────────────────────────────────────────────── */}
                <OrganEllipse cx={80} cy={162} rx={14} ry={12} id="stomach" activeCondition={g("stomach")} />

                {/* ── Hígado ─────────────────────────────────────────────────── */}
                <OrganEllipse cx={112} cy={158} rx={20} ry={17} id="liver" activeCondition={g("liver")} />

                {/* ── Páncreas ───────────────────────────────────────────────── */}
                <OrganEllipse cx={88} cy={178} rx={18} ry={7} id="pancreas" activeCondition={g("pancreas")} />

                {/* ── Riñones ────────────────────────────────────────────────── */}
                <OrganEllipse cx={66} cy={192} rx={10} ry={15} id="kidneys" activeCondition={g("kidneys")} />
                <OrganEllipse cx={114} cy={192} rx={10} ry={15} id="kidneys" activeCondition={g("kidneys")} />

                {/* ── Rodillas ───────────────────────────────────────────────── */}
                <OrganEllipse cx={72} cy={320} rx={12} ry={11} id="knees" activeCondition={g("knees")} />
                <OrganEllipse cx={108} cy={320} rx={12} ry={11} id="knees" activeCondition={g("knees")} />

                {/* ── Piernas (pantorrillas) ─────────────────────────────────── */}
                <OrganEllipse cx={68} cy={360} rx={11} ry={20} id="legs" activeCondition={g("legs")} />
                <OrganEllipse cx={112} cy={360} rx={11} ry={20} id="legs" activeCondition={g("legs")} />
            </svg>

            {/* Leyenda */}
            <div className="grid gap-1.5 w-full max-w-[200px]">
                {conditions.filter((c) => c.estado !== "resuelto").map((cond) => (
                    <div key={cond.nombre} className="flex items-center gap-2">
                        <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                                background: cond.estado === "activo"
                                    ? "rgba(220,50,50,0.75)"
                                    : "rgba(230,140,20,0.65)"
                            }}
                        />
                        <span className="text-[11px] leading-tight text-[color:var(--color-clinic-soft)]">{cond.nombre}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
