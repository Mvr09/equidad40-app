import { SafePlot } from "../components/SafePlot";
import { fmtNumber } from "../lib/format";
import type { CorrelationPair } from "../types";

type Props = {
    correlations: CorrelationPair[];
};

export function Correlations({ correlations }: Props) {
    const top = [...correlations]
        .sort((a, b) => b.abs_correlacion - a.abs_correlacion)
        .slice(0, 30);

    return (
        <section className="stack">
            <div className="card">
                <h2 className="card-title">Asociaciones descriptivas</h2>
                <p className="card-subtitle">
                    Correlaciones Spearman entre variables numéricas. No implican causalidad.
                    Algunas asociaciones reflejan cómo fueron construidos los subíndices.
                </p>

                <SafePlot
                    data={[
                        {
                            x: top.map((c) => `${c.variable_1} · ${c.variable_2}`),
                            y: top.map((c) => c.correlacion_spearman),
                            type: "bar"
                        }
                    ]}
                    layout={{
                        title: { text: "Top asociaciones descriptivas" },
                        autosize: true,
                        margin: { t: 50, r: 20, b: 180, l: 50 }
                    }}
                    style={{ width: "100%", height: "520px" }}
                    config={{ responsive: true }}
                />
            </div>

            <div className="card">
                <h2 className="card-title">Tabla de correlaciones</h2>
                <div className="table-wrap">
                    <table className="table">
                        <thead>
                        <tr>
                            <th>Variable 1</th>
                            <th>Variable 2</th>
                            <th>Spearman</th>
                            <th>|Spearman|</th>
                        </tr>
                        </thead>
                        <tbody>
                        {top.map((c) => (
                            <tr key={`${c.variable_1}-${c.variable_2}`}>
                                <td>{c.variable_1}</td>
                                <td>{c.variable_2}</td>
                                <td>{fmtNumber(c.correlacion_spearman, 3)}</td>
                                <td>{fmtNumber(c.abs_correlacion, 3)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}