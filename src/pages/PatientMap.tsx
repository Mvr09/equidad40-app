import { SafePlot } from "../components/SafePlot";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

export function PatientMap({ patients, onSelectPatient }: Props) {
    const clusters = Array.from(new Set(patients.map((patient) => patient.cluster_label_descriptivo))).sort();
    const traces = clusters.map((cluster) => {
        const rows = patients.filter((patient) => patient.cluster_label_descriptivo === cluster);
        return {
            x: rows.map((patient) => patient.pca_x),
            y: rows.map((patient) => patient.pca_y),
            customdata: rows.map((patient) => patient.paciente_id),
            text: rows.map((patient) =>
                `Paciente ${patient.paciente_id}<br>` +
                `IET-P ${fmtNumber(patient.ietp)}<br>` +
                `Ruta ${humanize(patient.ruta_recomendada)}<br>` +
                `Cluster ${humanize(patient.cluster_label_descriptivo)}`
            ),
            hoverinfo: "text",
            mode: "markers",
            type: "scatter",
            name: humanize(cluster),
            marker: {
                size: rows.map((patient) => Math.max(8, 8 + patient.n_barreras_acceso * 3)),
                line: { color: "#ffffff", width: 1 },
                opacity: 0.82
            }
        };
    });

    return (
        <section className="stack">
            <div className="card">
                <h2 className="card-title">Mapa de pacientes</h2>
                <p className="card-subtitle">
                    Cada punto representa un paciente. El mapa ubica perfiles por cluster descriptivo; click en un punto para abrir su ficha.
                </p>
                <SafePlot
                    data={traces}
                    layout={{
                        autosize: true,
                        margin: { t: 16, r: 24, b: 52, l: 52 },
                        xaxis: { title: { text: "Eje descriptivo PCA 1" }, zeroline: false },
                        yaxis: { title: { text: "Eje descriptivo PCA 2" }, zeroline: false },
                        legend: { orientation: "h", y: -0.18 }
                    }}
                    style={{ width: "100%", height: "620px" }}
                    config={{ responsive: true }}
                    onClick={(event) => {
                        const patientId = String(event.points?.[0]?.customdata ?? "");
                        if (patientId) onSelectPatient(patientId);
                    }}
                />
            </div>
        </section>
    );
}
