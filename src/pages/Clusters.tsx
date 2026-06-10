import { SafePlot } from "../components/SafePlot";
import { fmtNumber, fmtPercent } from "../lib/format";
import type { ClusterSummary, Patient } from "../types";

type Props = {
    patients: Patient[];
    clusterSummary: ClusterSummary[];
    onSelectPatient: (patientId: string) => void;
};

const PALETTE = ["#16352f", "#2a5c4e", "#4a8c74", "#6db89a", "#9dd4b8", "#bfe4d0", "#3d6b5e", "#5a8f7e"];

function InfoBox({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(216,231,222,0.25)] p-5 mb-6">
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[color:var(--color-clinic-green)]">{title}</p>
            <div className="mt-2 text-sm leading-7 text-[color:var(--color-clinic-soft)]">{children}</div>
        </div>
    );
}

export function Clusters({ patients, clusterSummary, onSelectPatient }: Props) {
    const labels = Array.from(new Set(patients.map((p) => p.cluster_label_descriptivo)));

    const traces = labels.map((label, i) => {
        const subset = patients.filter((p) => p.cluster_label_descriptivo === label);
        return {
            x: subset.map((p) => p.pca_x),
            y: subset.map((p) => p.pca_y),
            customdata: subset.map((p) => p.paciente_id),
            text: subset.map((p) =>
                `<b>${label}</b><br>IET-P ${fmtNumber(p.ietp)}<br>Ruta ${p.ruta_recomendada}<br>Cluster ${p.cluster_perfil}`
            ),
            hoverinfo: "text",
            mode: "markers",
            type: "scatter",
            name: label,
            marker: { color: PALETTE[i % PALETTE.length], size: 8, opacity: 0.8 }
        };
    });

    const plotConfig = { displayModeBar: false as const, responsive: true };
    const clusterNames = clusterSummary.map((c) => `C${c.cluster_perfil}`);

    return (
        <section className="stack">
            <InfoBox title="¿Qué son los clusters?">
                Los <strong>clusters descriptivos</strong> son grupos de pacientes con perfiles similares,
                obtenidos mediante algoritmos de agrupamiento no supervisado (k-means sobre variables
                clínico-sociales). <strong>No son diagnósticos ni fenotipos clínicos validados</strong>.
                Sirven para identificar patrones de necesidad, planificar recursos y detectar grupos
                sub-representados. La proyección PCA reduce las dimensiones al plano para visualizar
                la separación entre grupos.
            </InfoBox>

            {/* Mapa PCA */}
            <div className="card animate-fade-slide stagger-1">
                <h2 className="card-title">Mapa de perfiles descriptivos (PCA)</h2>
                <p className="card-subtitle">
                    Proyección bidimensional de las variables descriptivas. Cada punto es un paciente.
                    Haz clic para abrir su expediente. Los colores indican el cluster asignado.
                </p>
                <SafePlot
                    data={traces}
                    layout={{
                        autosize: true,
                        margin: { t: 20, r: 20, b: 50, l: 60 },
                        xaxis: { title: { text: "PCA 1" } },
                        yaxis: { title: { text: "PCA 2" } },
                        legend: { orientation: "h", y: -0.2 }
                    }}
                    style={{ width: "100%", height: "500px" }}
                    config={{ responsive: true, displayModeBar: true }}
                    onClick={(event) => {
                        const point = event.points?.[0];
                        const patientId = String(point?.customdata ?? "");
                        if (patientId) onSelectPatient(patientId);
                    }}
                />
            </div>

            {/* Comparativa de clusters — IET-P medio */}
            <div className="grid-2">
                <div className="card animate-fade-slide stagger-2">
                    <h3 className="card-title text-lg">IET-P medio por cluster</h3>
                    <p className="card-subtitle">Carga clínico-social promedio. Cluster con mayor IET-P = mayor necesidad de atención.</p>
                    <SafePlot
                        data={[{
                            x: clusterNames,
                            y: clusterSummary.map((c) => c.ietp_medio),
                            type: "bar",
                            marker: { color: clusterSummary.map((_, i) => PALETTE[i % PALETTE.length]) },
                            text: clusterSummary.map((c) => fmtNumber(c.ietp_medio)),
                            textposition: "outside"
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 30, r: 20, b: 50, l: 60 },
                            yaxis: { title: { text: "IET-P medio" } }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>

                <div className="card animate-fade-slide stagger-3">
                    <h3 className="card-title text-lg">% Top revisión por cluster</h3>
                    <p className="card-subtitle">Proporción de pacientes en cohorte de revisión prioritaria.</p>
                    <SafePlot
                        data={[{
                            x: clusterNames,
                            y: clusterSummary.map((c) => c.pct_top_revision * 100),
                            type: "bar",
                            marker: { color: clusterSummary.map((c) =>
                                c.pct_top_revision > 0.4 ? "#c0392b" : c.pct_top_revision > 0.2 ? PALETTE[1] : PALETTE[0]
                            )},
                            text: clusterSummary.map((c) => fmtPercent(c.pct_top_revision)),
                            textposition: "outside"
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 30, r: 20, b: 50, l: 60 },
                            yaxis: { title: { text: "% top revisión" } }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>
            </div>

            {/* Distancia + ruralidad */}
            <div className="grid-2">
                <div className="card animate-fade-slide stagger-4">
                    <h3 className="card-title text-lg">Distancia media al centro (km)</h3>
                    <p className="card-subtitle">Indica accesibilidad geográfica por cluster.</p>
                    <SafePlot
                        data={[{
                            x: clusterNames,
                            y: clusterSummary.map((c) => c.distancia_media_km),
                            type: "bar",
                            marker: { color: PALETTE[2], opacity: 0.85 },
                            text: clusterSummary.map((c) => `${fmtNumber(c.distancia_media_km)} km`),
                            textposition: "outside"
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 30, r: 20, b: 50, l: 60 },
                            yaxis: { title: { text: "km" } }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>

                <div className="card animate-fade-slide stagger-5">
                    <h3 className="card-title text-lg">Delta equidad medio por cluster</h3>
                    <p className="card-subtitle">Corrección de equidad aplicada por grupo. Positivo = el cluster se beneficia del corrector.</p>
                    <SafePlot
                        data={[{
                            x: clusterNames,
                            y: clusterSummary.map((c) => c.delta_medio),
                            type: "bar",
                            marker: { color: clusterSummary.map((c) =>
                                c.delta_medio > 0 ? "#2a5c4e" : "#c0392b"
                            )}
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 30, r: 20, b: 50, l: 60 },
                            yaxis: { title: { text: "Delta medio" } }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>
            </div>

            {/* Tabla resumen */}
            <div className="card">
                <h2 className="card-title">Resumen de clusters</h2>
                <p className="card-subtitle">
                    Clusters descriptivos no supervisados. El cluster con mayor ruralidad, distancia y delta
                    es el perfil más útil para explicar el impacto del corrector de equidad.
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
                            <th>% top revisión</th>
                            <th>% rural</th>
                        </tr>
                        </thead>
                        <tbody>
                        {clusterSummary.map((c) => (
                            <tr key={c.cluster_perfil}>
                                <td><strong>{c.cluster_perfil}</strong></td>
                                <td>{c.n_pacientes}</td>
                                <td>{fmtNumber(c.ietp_medio)}</td>
                                <td>{fmtNumber(c.ic_medio)}</td>
                                <td>{fmtNumber(c.is_medio)}</td>
                                <td>{fmtNumber(c.vulnerabilidad_media)}</td>
                                <td>{fmtNumber(c.distancia_media_km)} km</td>
                                <td className={c.delta_medio > 0 ? "text-emerald-700 font-semibold" : c.delta_medio < 0 ? "text-red-700 font-semibold" : ""}>
                                    {fmtNumber(c.delta_medio)}
                                </td>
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
