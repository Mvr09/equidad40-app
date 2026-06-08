import { SafePlot } from "../components/SafePlot";
import { fmtNumber, fmtPercent } from "../lib/format";
import type { ClusterSummary, Patient } from "../types";

type Props = {
    patients: Patient[];
    clusterSummary: ClusterSummary[];
    onSelectPatient: (patientId: string) => void;
};

export function Clusters({ patients, clusterSummary, onSelectPatient }: Props) {
    const labels = Array.from(new Set(patients.map((p) => p.cluster_label_descriptivo)));

    const traces = labels.map((label) => {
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
            mode: "markers",
            type: "scatter",
            name: label
        };
    });

    return (
        <section className="stack">
            <div className="card">
                <h2 className="card-title">Mapa de perfiles descriptivos</h2>
                <p className="card-subtitle">
                    Proyección PCA de variables descriptivas. Haz click en un punto para abrir la ficha.
                </p>

                <SafePlot
                    data={traces}
                    layout={{
                        autosize: true,
                        margin: { t: 30, r: 20, b: 50, l: 50 },
                        xaxis: { title: { text: "PCA 1" } },
                        yaxis: { title: { text: "PCA 2" } }
                    }}
                    style={{ width: "100%", height: "560px" }}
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
                    Clusters descriptivos no supervisados. No equivalen a fenotipos clínicos validados.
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
                                <td>{fmtNumber(c.delta_medio)}</td>
                                <td>{fmtPercent(c.pct_top_revision)}</td>
                                <td>{fmtPercent(c.pct_rural)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <p className="card-subtitle" style={{ marginTop: 16 }}>
                    Lectura sugerida: el cluster con mayor ruralidad, distancia y delta es el perfil
                    más útil para explicar el impacto del corrector de equidad.
                </p>
            </div>
        </section>
    );
}