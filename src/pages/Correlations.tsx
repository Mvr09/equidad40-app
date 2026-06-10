import { SafePlot } from "../components/SafePlot";
import { fmtNumber } from "../lib/format";
import type { CorrelationPair } from "../types";

type Props = {
    correlations: CorrelationPair[];
};

function InfoBox({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(216,231,222,0.25)] p-5 mb-6">
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[color:var(--color-clinic-green)]">{title}</p>
            <div className="mt-2 text-sm leading-7 text-[color:var(--color-clinic-soft)]">{children}</div>
        </div>
    );
}

export function Correlations({ correlations }: Props) {
    const top = [...correlations]
        .sort((a, b) => b.abs_correlacion - a.abs_correlacion)
        .slice(0, 30);

    const plotConfig = { displayModeBar: false as const, responsive: true };

    // Positivas vs negativas
    const positivas = top.filter((c) => c.correlacion_spearman > 0);
    const negativas = top.filter((c) => c.correlacion_spearman < 0);

    // Heatmap-style: get unique vars
    const vars = Array.from(new Set([...top.map((c) => c.variable_1), ...top.map((c) => c.variable_2)])).slice(0, 12);
    const heatZ = vars.map((v1) =>
        vars.map((v2) => {
            if (v1 === v2) return 1;
            const pair = top.find((c) =>
                (c.variable_1 === v1 && c.variable_2 === v2) ||
                (c.variable_1 === v2 && c.variable_2 === v1)
            );
            return pair ? pair.correlacion_spearman : 0;
        })
    );

    return (
        <section className="stack">
            <InfoBox title="¿Qué son las correlaciones Spearman?">
                La <strong>correlación de Spearman</strong> mide la asociación monotónica entre dos variables:
                valor de <em>+1</em> indica relación perfecta positiva, <em>–1</em> perfecta negativa, y <em>0</em> ausencia de relación.
                <strong> No implican causalidad</strong> — una correlación alta puede reflejar cómo se construyeron los índices,
                no una relación clínica real. Se usa para explorar qué variables se mueven juntas
                y pueden orientar hipótesis de análisis más profundos.
            </InfoBox>

            {/* Barras top correlaciones */}
            <div className="card animate-fade-slide stagger-1">
                <h2 className="card-title">Top 30 asociaciones descriptivas</h2>
                <p className="card-subtitle">Verde = asociación positiva. Rojo = asociación negativa. Ordenado por valor absoluto.</p>
                <SafePlot
                    data={[{
                        x: top.map((c) => `${c.variable_1} · ${c.variable_2}`),
                        y: top.map((c) => c.correlacion_spearman),
                        type: "bar",
                        marker: {
                            color: top.map((c) => c.correlacion_spearman > 0 ? "#2a5c4e" : "#c0392b"),
                            opacity: 0.85
                        }
                    }]}
                    layout={{
                        autosize: true,
                        margin: { t: 20, r: 20, b: 200, l: 60 },
                        xaxis: { tickangle: -45 },
                        yaxis: { title: { text: "Spearman" }, range: [-1, 1] }
                    }}
                    style={{ width: "100%", height: "520px" }}
                    config={plotConfig}
                />
            </div>

            {/* Positivas vs negativas side by side */}
            <div className="grid-2">
                <div className="card animate-fade-slide stagger-2">
                    <h3 className="card-title text-lg">Asociaciones positivas</h3>
                    <p className="card-subtitle">Variables que suben juntas.</p>
                    <SafePlot
                        data={[{
                            x: positivas.map((c) => c.correlacion_spearman),
                            y: positivas.map((c) => `${c.variable_1} · ${c.variable_2}`),
                            type: "bar",
                            orientation: "h",
                            marker: { color: "#2a5c4e", opacity: 0.85 }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 30, b: 40, l: 200 },
                            xaxis: { range: [0, 1], title: { text: "Spearman" } }
                        }}
                        style={{ width: "100%", height: `${Math.max(200, positivas.length * 24)}px` }}
                        config={plotConfig}
                    />
                </div>

                <div className="card animate-fade-slide stagger-3">
                    <h3 className="card-title text-lg">Asociaciones negativas</h3>
                    <p className="card-subtitle">Variables que se mueven en sentido opuesto.</p>
                    <SafePlot
                        data={[{
                            x: negativas.map((c) => Math.abs(c.correlacion_spearman)),
                            y: negativas.map((c) => `${c.variable_1} · ${c.variable_2}`),
                            type: "bar",
                            orientation: "h",
                            marker: { color: "#c0392b", opacity: 0.85 }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 30, b: 40, l: 200 },
                            xaxis: { range: [0, 1], title: { text: "|Spearman|" } }
                        }}
                        style={{ width: "100%", height: `${Math.max(200, negativas.length * 24)}px` }}
                        config={plotConfig}
                    />
                </div>
            </div>

            {/* Heatmap */}
            {vars.length >= 4 && (
                <div className="card animate-fade-slide stagger-4">
                    <h2 className="card-title">Mapa de calor de correlaciones</h2>
                    <p className="card-subtitle">
                        Intensidad = fuerza de la correlación. Verde oscuro = positiva fuerte, rojo = negativa fuerte.
                        Solo se muestran las 12 variables con más asociaciones.
                    </p>
                    <SafePlot
                        data={[{
                            z: heatZ,
                            x: vars,
                            y: vars,
                            type: "heatmap",
                            colorscale: [
                                [0, "#c0392b"],
                                [0.5, "#f5f2ee"],
                                [1, "#16352f"]
                            ],
                            zmin: -1,
                            zmax: 1,
                            showscale: true
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 80, b: 120, l: 120 },
                            xaxis: { tickangle: -40 },
                        }}
                        style={{ width: "100%", height: "520px" }}
                        config={{ ...plotConfig, displayModeBar: true }}
                    />
                </div>
            )}

            {/* Tabla */}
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
                                <td className={c.correlacion_spearman > 0.3 ? "text-emerald-700 font-semibold" : c.correlacion_spearman < -0.3 ? "text-red-700 font-semibold" : ""}>
                                    {fmtNumber(c.correlacion_spearman, 3)}
                                </td>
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
