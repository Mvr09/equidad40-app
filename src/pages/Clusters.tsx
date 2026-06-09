import { SafePlot } from "../components/SafePlot";
import { fmtNumber, fmtPercent, humanize } from "../lib/format";
import type { ClusterSummary, Patient } from "../types";

type Props = {
    patients: Patient[];
    clusterSummary: ClusterSummary[];
    onSelectPatient: (patientId: string) => void;
};

function mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((acc, value) => acc + value, 0) / values.length;
}

export function Clusters({ patients, clusterSummary, onSelectPatient }: Props) {
    const labels = Array.from(new Set(patients.map((p) => p.cluster_label_descriptivo))).filter(Boolean);
    const palette = ["#0f766e", "#2563eb", "#d97706", "#be123c", "#4f46e5", "#0891b2"];
    const visibleClusters = Array.from(new Set(patients.map((p) => p.cluster_perfil))).length;
    const outliers = patients.filter((p) => p.outlier_perfil).length;
    const highestEquityCluster = [...clusterSummary].sort((a, b) => b.delta_medio - a.delta_medio)[0];
    const highestRuralCluster = [...clusterSummary].sort((a, b) => b.pct_rural - a.pct_rural)[0];

    const traces = labels.map((label, index) => {
        const subset = patients.filter((p) => p.cluster_label_descriptivo === label);

        return {
            x: subset.map((p) => p.pca_x),
            y: subset.map((p) => p.pca_y),
            customdata: subset.map((p) => p.paciente_id),
            text: subset.map((p) =>
                `Paciente ${p.paciente_id}<br>` +
                `IET-P ${p.ietp}<br>` +
                `Ruta ${p.ruta_recomendada}<br>` +
                `Cluster ${p.cluster_perfil}<br>` +
                `Vulnerabilidad ${p.vulnerabilidad_social}`
            ),
            hoverinfo: "text",
            marker: {
                size: subset.map((p) => p.cohorte_top_revision ? 14 : 9),
                color: palette[index % palette.length],
                opacity: 0.82,
                line: { color: "white", width: 1 }
            },
            mode: "markers",
            type: "scatter",
            name: humanize(label)
        };
    });

    return (
        <section className="stack">
            <div className="hero-card compact">
                <div>
                    <div className="eyebrow">Perfiles descriptivos</div>
                    <h2 className="hero-title">Clusters como mapa operativo, no como diagnostico</h2>
                    <p className="hero-copy">
                        El PCA ayuda a localizar perfiles similares. Los puntos grandes pertenecen a la cohorte top revision.
                    </p>
                </div>
            </div>

            <div className="grid-4 signal-grid">
                <div className="signal-card">
                    <span className="signal-label">Clusters visibles</span>
                    <strong>{visibleClusters}</strong>
                    <small>{patients.length} pacientes filtrados</small>
                </div>
                <div className="signal-card warn">
                    <span className="signal-label">Cluster mayor delta</span>
                    <strong>{highestEquityCluster?.cluster_perfil ?? "-"}</strong>
                    <small>Delta medio {fmtNumber(highestEquityCluster?.delta_medio ?? 0)}</small>
                </div>
                <div className="signal-card good">
                    <span className="signal-label">Cluster mas rural</span>
                    <strong>{highestRuralCluster?.cluster_perfil ?? "-"}</strong>
                    <small>{fmtPercent(highestRuralCluster?.pct_rural ?? 0)} rural</small>
                </div>
                <div className="signal-card danger">
                    <span className="signal-label">Outliers visibles</span>
                    <strong>{outliers}</strong>
                    <small>IET-P medio {fmtNumber(mean(patients.map((p) => p.ietp)))}</small>
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">Mapa de perfiles descriptivos</h2>
                <p className="card-subtitle">
                    Proyeccion PCA de variables descriptivas. Haz click en un punto para abrir la ficha.
                </p>

                <SafePlot
                    data={traces}
                    layout={{
                        autosize: true,
                        paper_bgcolor: "rgba(0,0,0,0)",
                        plot_bgcolor: "rgba(0,0,0,0)",
                        margin: { t: 20, r: 20, b: 50, l: 50 },
                        xaxis: { title: { text: "PCA 1" }, zeroline: false },
                        yaxis: { title: { text: "PCA 2" }, zeroline: false },
                        legend: { orientation: "h", y: -0.18 }
                    }}
                    style={{ width: "100%", height: "610px" }}
                    config={{ responsive: true }}
                    onClick={(event) => {
                        const point = event.points?.[0];
                        const patientId = String(point?.customdata ?? "");
                        if (patientId) onSelectPatient(patientId);
                    }}
                />
            </div>

            <div className="card">
                <h2 className="card-title">Resumen de clusters</h2>
                <p className="card-subtitle">
                    Clusters descriptivos no supervisados. No equivalen a fenotipos clinicos validados.
                </p>

                <div className="table-wrap">
                    <table className="table">
                        <thead>
                        <tr>
                            <th>Cluster</th>
                            <th>n</th>
                            <th>IET-P medio</th>
                            <th>IC medio</th>
                            <th>IS medio</th>
                            <th>Vulnerabilidad</th>
                            <th>Distancia</th>
                            <th>Delta</th>
                            <th>% top revision</th>
                            <th>% rural</th>
                        </tr>
                        </thead>
                        <tbody>
                        {clusterSummary.map((c) => (
                            <tr key={c.cluster_perfil}>
                                <td><span className="cluster-dot" style={{ background: palette[c.cluster_perfil % palette.length] }} /> <strong>{c.cluster_perfil}</strong></td>
                                <td>{c.n_pacientes}</td>
                                <td>{fmtNumber(c.ietp_medio)}</td>
                                <td>{fmtNumber(c.ic_medio)}</td>
                                <td>{fmtNumber(c.is_medio)}</td>
                                <td>{fmtNumber(c.vulnerabilidad_media)}</td>
                                <td>{fmtNumber(c.distancia_media_km)} km</td>
                                <td>{fmtNumber(c.delta_medio)}</td>
                                <td>{fmtPercent(c.pct_top_revision)}</td>
                                <td>{fmtPercent(c.pct_rural)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
