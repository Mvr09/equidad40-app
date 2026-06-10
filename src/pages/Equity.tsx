import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber } from "../lib/format";
import { patientName } from "../lib/names";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

const CLINIC_GREEN = "#16352f";
const CLINIC_AMBER = "#c07a1a";

function InfoBox({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(216,231,222,0.25)] p-5 mb-6">
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[color:var(--color-clinic-green)]">{title}</p>
            <div className="mt-2 text-sm leading-7 text-[color:var(--color-clinic-soft)]">{children}</div>
        </div>
    );
}

export function Equity({ patients, onSelectPatient }: Props) {
    const cambios = patients
        .filter((p) => p.cohorte_cambio_por_equidad)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad);

    const subidas = patients
        .filter((p) => p.cohorte_subida_ranking_equidad)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad);

    const topSubidas = subidas.slice(0, 10);

    const deltaCounts = patients.reduce<Record<string, number>>((acc, p) => {
        const key = String(p.delta_equidad);
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
    }, {});

    const plotConfig = { displayModeBar: false as const, responsive: true };

    // IET-P by ruralidad box plot data
    const ruralidades = Array.from(new Set(patients.map((p) => p.ruralidad)));
    const boxTraces = ruralidades.map((r) => ({
        y: patients.filter((p) => p.ruralidad === r).map((p) => p.ietp),
        type: "box" as const,
        name: r,
        marker: { color: CLINIC_GREEN },
        boxmean: true
    }));

    // Vulnerability scatter colored by ruralidad
    const rurColors: Record<string, string> = {};
    const palette = ["#16352f", "#2a5c4e", "#4a8c74", "#6db89a", "#9dd4b8", "#bfe4d0"];
    ruralidades.forEach((r, i) => { rurColors[r] = palette[i % palette.length]; });

    return (
        <section className="stack">
            <InfoBox title="¿Qué es la Equidad en este sistema?">
                El <strong>corrector de equidad</strong> ajusta la prioridad de un paciente incorporando factores
                de vulnerabilidad social, ruralidad y dificultad de acceso al sistema sanitario.
                El <strong>delta equidad</strong> refleja cuánto varía su posición en la cola de atención
                al aplicar este corrector. Un delta positivo significa que el paciente sube en la lista;
                negativo que baja. El objetivo es reducir la brecha entre necesidad real y atención recibida.
            </InfoBox>

            <div className="grid-2">
                <div className="card animate-fade-slide stagger-1">
                    <h3 className="card-title text-lg">Vulnerabilidad social vs IET-P</h3>
                    <p className="card-subtitle">Color = ruralidad. Mayor vulnerabilidad y IET-P implica mayor urgencia de atención.</p>
                    <SafePlot
                        data={ruralidades.map((r) => ({
                            x: patients.filter((p) => p.ruralidad === r).map((p) => p.vulnerabilidad_social),
                            y: patients.filter((p) => p.ruralidad === r).map((p) => p.ietp),
                            mode: "markers",
                            type: "scatter",
                            name: r,
                            marker: { color: rurColors[r], size: 7, opacity: 0.75 },
                            text: patients.filter((p) => p.ruralidad === r).map((p) =>
                                `${patientName(p.paciente_id, p.sexo)}<br>IET-P ${fmtNumber(p.ietp)}<br>Delta ${p.delta_equidad}`),
                            hoverinfo: "text"
                        }))}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 20, b: 50, l: 60 },
                            xaxis: { title: { text: "Vulnerabilidad social" } },
                            yaxis: { title: { text: "IET-P" } },
                            showlegend: true,
                            legend: { orientation: "h", y: -0.2 }
                        }}
                        style={{ width: "100%", height: "360px" }}
                        config={{ ...plotConfig, displayModeBar: true }}
                    />
                </div>

                <div className="card animate-fade-slide stagger-2">
                    <h3 className="card-title text-lg">Delta equidad</h3>
                    <p className="card-subtitle">Distribución del corrector aplicado. Positivo = paciente sube en la cola.</p>
                    <SafePlot
                        data={[{
                            x: Object.keys(deltaCounts).map(Number).sort((a, b) => a - b),
                            y: Object.keys(deltaCounts).map(Number).sort((a, b) => a - b).map((k) => deltaCounts[String(k)]),
                            type: "bar",
                            marker: {
                                color: Object.keys(deltaCounts).map(Number).sort((a, b) => a - b)
                                    .map((k) => k > 0 ? CLINIC_GREEN : k < 0 ? "#c0392b" : "#aaa")
                            }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 20, b: 50, l: 60 },
                            xaxis: { title: { text: "Delta equidad" } },
                            yaxis: { title: { text: "N pacientes" } }
                        }}
                        style={{ width: "100%", height: "360px" }}
                        config={plotConfig}
                    />
                </div>
            </div>

            {/* IET-P por ruralidad */}
            <div className="card animate-fade-slide stagger-3">
                <h3 className="card-title text-lg">IET-P por ruralidad</h3>
                <p className="card-subtitle">Comparativa de carga asistencial según tipo de zona. Las zonas rurales suelen concentrar mayor IET-P con menor acceso a recursos.</p>
                <SafePlot
                    data={boxTraces}
                    layout={{
                        autosize: true,
                        margin: { t: 20, r: 20, b: 60, l: 60 },
                        yaxis: { title: { text: "IET-P" } },
                        showlegend: false
                    }}
                    style={{ width: "100%", height: "320px" }}
                    config={plotConfig}
                />
            </div>

            {/* Top subidas */}
            {topSubidas.length > 0 && (
                <div className="card animate-fade-slide">
                    <h3 className="card-title text-lg">Top subidas de rango por equidad</h3>
                    <p className="card-subtitle">Pacientes que más posiciones ganan al aplicar el corrector de equidad. Son los más beneficiados por la corrección.</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                        {topSubidas.map((p) => (
                            <button
                                key={p.paciente_id}
                                className="rounded-[20px] border border-[color:var(--color-clinic-border)] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-clinic)]"
                                onClick={() => onSelectPatient(p.paciente_id)}
                            >
                                <p className="text-sm font-semibold leading-snug">{patientName(p.paciente_id, p.sexo)}</p>
                                <p className="mt-1.5 text-lg font-bold text-emerald-600">↑ +{p.rank_shift_equidad}</p>
                                <p className="text-[11px] text-[color:var(--color-clinic-soft)]">posiciones</p>
                                <p className="mt-2 text-xs text-[color:var(--color-clinic-soft)]">IET-P {fmtNumber(p.ietp)}</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="card">
                <h2 className="card-title">Pacientes con cambio de ruta por equidad</h2>
                <p className="card-subtitle">
                    Casos donde la ruta cambia al incorporar el corrector de equidad. La columna <em>Subida rank</em> muestra el desplazamiento en la cola.
                </p>
                <PatientTable patients={cambios} onSelectPatient={onSelectPatient} />
            </div>

            <div className="card">
                <h2 className="card-title">Subidas relevantes por equidad</h2>
                <p className="card-subtitle">
                    Pacientes que suben al menos 25 posiciones al incorporar el corrector.
                </p>
                <PatientTable patients={subidas} onSelectPatient={onSelectPatient} />
            </div>
        </section>
    );
}
