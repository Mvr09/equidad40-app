import { SafePlot } from "../components/SafePlot";
import { fmtNumber, humanize } from "../lib/format";
import type { CorrelationPair } from "../types";

type Props = {
    correlations: CorrelationPair[];
};

function label(correlation: CorrelationPair): string {
    return `${humanize(correlation.variable_1)} vs ${humanize(correlation.variable_2)}`;
}

function strength(value: number): string {
    const abs = Math.abs(value);
    if (abs >= 0.7) return "muy fuerte";
    if (abs >= 0.5) return "fuerte";
    if (abs >= 0.3) return "moderada";
    return "debil";
}

export function Correlations({ correlations }: Props) {
    const top = [...correlations]
        .sort((a, b) => b.abs_correlacion - a.abs_correlacion)
        .slice(0, 24);
    const positives = top.filter((c) => c.correlacion_spearman >= 0).slice(0, 4);
    const negatives = top.filter((c) => c.correlacion_spearman < 0).slice(0, 4);
    const orderedForPlot = [...top].reverse();

    return (
        <section className="stack">
            <div className="hero-card compact">
                <div>
                    <div className="eyebrow">Spearman descriptivo</div>
                    <h2 className="hero-title">Correlaciones directas, ordenadas por intensidad</h2>
                    <p className="hero-copy">
                        El signo indica direccion y la longitud de la barra indica fuerza. Estas asociaciones no prueban causalidad.
                    </p>
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <h2 className="card-title">Asociaciones positivas mas claras</h2>
                    <div className="correlation-list">
                        {positives.map((correlation) => (
                            <div className="correlation-card positive" key={`${correlation.variable_1}-${correlation.variable_2}`}>
                                <div>
                                    <strong>{label(correlation)}</strong>
                                    <span>{strength(correlation.correlacion_spearman)}</span>
                                </div>
                                <b>+{fmtNumber(correlation.correlacion_spearman, 3)}</b>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h2 className="card-title">Asociaciones negativas mas claras</h2>
                    <div className="correlation-list">
                        {negatives.map((correlation) => (
                            <div className="correlation-card negative" key={`${correlation.variable_1}-${correlation.variable_2}`}>
                                <div>
                                    <strong>{label(correlation)}</strong>
                                    <span>{strength(correlation.correlacion_spearman)}</span>
                                </div>
                                <b>{fmtNumber(correlation.correlacion_spearman, 3)}</b>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="card">
                <SafePlot
                    data={[{
                        x: orderedForPlot.map((c) => c.correlacion_spearman),
                        y: orderedForPlot.map(label),
                        type: "bar",
                        orientation: "h",
                        marker: {
                            color: orderedForPlot.map((c) => c.correlacion_spearman >= 0 ? "#0f766e" : "#be123c")
                        },
                        text: orderedForPlot.map((c) => fmtNumber(c.correlacion_spearman, 3)),
                        textposition: "outside"
                    }]}
                    layout={{
                        title: { text: "Top correlaciones por intensidad absoluta" },
                        xaxis: { title: { text: "Spearman" }, range: [-1, 1], zeroline: true, zerolinewidth: 2 },
                        yaxis: { automargin: true },
                        paper_bgcolor: "rgba(0,0,0,0)",
                        plot_bgcolor: "rgba(0,0,0,0)",
                        autosize: true,
                        margin: { t: 60, r: 60, b: 50, l: 230 }
                    }}
                    style={{ width: "100%", height: "720px" }}
                    config={{ responsive: true }}
                />
            </div>

            <div className="card">
                <h2 className="card-title">Tabla de correlaciones prioritarias</h2>
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                        <tr>
                            <th>Relacion</th>
                            <th>Direccion</th>
                            <th>Spearman</th>
                            <th>Intensidad</th>
                        </tr>
                        </thead>
                        <tbody>
                        {top.map((correlation) => (
                            <tr key={`${correlation.variable_1}-${correlation.variable_2}`}>
                                <td>{label(correlation)}</td>
                                <td>{correlation.correlacion_spearman >= 0 ? "positiva" : "negativa"}</td>
                                <td>{fmtNumber(correlation.correlacion_spearman, 3)}</td>
                                <td>{strength(correlation.correlacion_spearman)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
