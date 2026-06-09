import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber, fmtPercent } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

function pct(part: number, total: number): number {
    return total === 0 ? 0 : (part / total) * 100;
}

export function Equity({ patients, onSelectPatient }: Props) {
    const cambios = patients
        .filter((p) => p.cohorte_cambio_por_equidad)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad);

    const subidas = patients
        .filter((p) => p.cohorte_subida_ranking_equidad)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad);

    const conDelta = patients.filter((p) => p.delta_equidad > 0);
    const cargaSocial = patients.filter((p) => p.cohorte_carga_social_alta);
    const deltaCounts = patients.reduce<Record<string, number>>((acc, p) => {
        const key = `Delta ${fmtNumber(p.delta_equidad, 0)}`;
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
    }, {});
    const rankedByShift = [...patients]
        .filter((p) => p.rank_shift_equidad > 0)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad)
        .slice(0, 12);

    return (
        <section className="stack">
            <div className="hero-card compact">
                <div>
                    <div className="eyebrow">Corrector de equidad</div>
                    <h2 className="hero-title">Donde el ajuste cambia la prioridad relativa</h2>
                    <p className="hero-copy">
                        Vista centrada en delta, cambio de ruta y subida de ranking. Los puntos y tablas siguen siendo descriptivos.
                    </p>
                </div>
            </div>

            <div className="grid-4 signal-grid">
                <div className="signal-card">
                    <span className="signal-label">Con delta</span>
                    <strong>{conDelta.length}</strong>
                    <small>{fmtPercent(pct(conDelta.length, patients.length))} visible</small>
                </div>
                <div className="signal-card warn">
                    <span className="signal-label">Cambio de ruta</span>
                    <strong>{cambios.length}</strong>
                    <small>{fmtPercent(pct(cambios.length, patients.length))} visible</small>
                </div>
                <div className="signal-card good">
                    <span className="signal-label">Sube ranking</span>
                    <strong>{subidas.length}</strong>
                    <small>25+ posiciones</small>
                </div>
                <div className="signal-card danger">
                    <span className="signal-label">Carga social alta</span>
                    <strong>{cargaSocial.length}</strong>
                    <small>{fmtPercent(pct(cargaSocial.length, patients.length))} visible</small>
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <SafePlot
                        data={[{
                            x: patients.map((p) => p.vulnerabilidad_social),
                            y: patients.map((p) => p.ietp),
                            mode: "markers",
                            type: "scatter",
                            marker: {
                                size: patients.map((p) => Math.max(8, 8 + p.delta_equidad * 2)),
                                color: patients.map((p) => p.delta_equidad),
                                colorscale: [[0, "#94a3b8"], [0.5, "#f59e0b"], [1, "#be123c"]],
                                showscale: true,
                                colorbar: { title: { text: "Delta" } },
                                line: { color: "white", width: 1 }
                            },
                            text: patients.map((p) =>
                                `Paciente ${p.paciente_id}<br>IET-P ${p.ietp}<br>Vulnerabilidad ${p.vulnerabilidad_social}<br>Delta ${p.delta_equidad}<br>Ruta ${p.ruta_recomendada}`
                            ),
                            hoverinfo: "text"
                        }]}
                        layout={{
                            title: { text: "Vulnerabilidad social vs IET-P" },
                            xaxis: { title: { text: "Vulnerabilidad social" } },
                            yaxis: { title: { text: "IET-P" } },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            autosize: true,
                            margin: { t: 50, r: 30, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "440px" }}
                        config={{ responsive: true }}
                    />
                </div>

                <div className="card">
                    <SafePlot
                        data={[{
                            x: Object.keys(deltaCounts),
                            y: Object.values(deltaCounts),
                            type: "bar",
                            marker: { color: ["#94a3b8", "#0f766e", "#f59e0b", "#be123c"] }
                        }]}
                        layout={{
                            title: { text: "Distribucion del corrector" },
                            xaxis: { title: { text: "Delta equidad" } },
                            yaxis: { title: { text: "N pacientes" } },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            autosize: true,
                            margin: { t: 50, r: 20, b: 60, l: 50 }
                        }}
                        style={{ width: "100%", height: "440px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="card">
                <SafePlot
                    data={[{
                        x: rankedByShift.map((p) => p.rank_shift_equidad),
                        y: rankedByShift.map((p) => `Paciente ${p.paciente_id}`),
                        type: "bar",
                        orientation: "h",
                        marker: { color: "#0f766e" },
                        text: rankedByShift.map((p) => `IET-P ${fmtNumber(p.ietp)}`),
                        textposition: "outside"
                    }]}
                    layout={{
                        title: { text: "Mayores subidas por equidad" },
                        xaxis: { title: { text: "Posiciones ganadas" } },
                        yaxis: { automargin: true },
                        paper_bgcolor: "rgba(0,0,0,0)",
                        plot_bgcolor: "rgba(0,0,0,0)",
                        autosize: true,
                        margin: { t: 50, r: 60, b: 50, l: 120 }
                    }}
                    style={{ width: "100%", height: "430px" }}
                    config={{ displayModeBar: false, responsive: true }}
                />
            </div>

            <div className="card">
                <h2 className="card-title">Pacientes con cambio de ruta por equidad</h2>
                <p className="card-subtitle">
                    Casos donde la ruta cambia al incorporar el corrector de equidad.
                </p>
                <PatientTable patients={cambios} onSelectPatient={onSelectPatient} />
            </div>

            <div className="card">
                <h2 className="card-title">Subidas relevantes por equidad</h2>
                <p className="card-subtitle">
                    Pacientes que suben al menos 25 posiciones relativas al incorporar el corrector.
                </p>
                <PatientTable patients={subidas} limit={30} onSelectPatient={onSelectPatient} />
            </div>
        </section>
    );
}
