import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

export function Equity({ patients, onSelectPatient }: Props) {
    const cambios = patients
        .filter((p) => p.cohorte_cambio_por_equidad)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad);

    const subidas = patients
        .filter((p) => p.cohorte_subida_ranking_equidad)
        .sort((a, b) => b.rank_shift_equidad - a.rank_shift_equidad);

    const deltaCounts = patients.reduce<Record<string, number>>((acc, p) => {
        const key = String(p.delta_equidad);
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
    }, {});

    return (
        <section className="stack">
            <div className="grid-2">
                <div className="card">
                    <SafePlot
                        data={[
                            {
                                x: patients.map((p) => p.vulnerabilidad_social),
                                y: patients.map((p) => p.ietp),
                                mode: "markers",
                                type: "scatter",
                                text: patients.map((p) =>
                                    `Paciente ${p.paciente_id}<br>IET-P ${p.ietp}<br>Ruralidad ${p.ruralidad}<br>Delta ${p.delta_equidad}`
                                ),
                                hoverinfo: "text"
                            }
                        ]}
                        layout={{
                            title: { text: "Vulnerabilidad social vs IET-P" },
                            xaxis: { title: { text: "Vulnerabilidad social" } },
                            yaxis: { title: { text: "IET-P" } },
                            autosize: true,
                            margin: { t: 50, r: 20, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "420px" }}
                        config={{ responsive: true }}
                    />
                </div>

                <div className="card">
                    <SafePlot
                        data={[
                            {
                                x: Object.keys(deltaCounts),
                                y: Object.values(deltaCounts),
                                type: "bar"
                            }
                        ]}
                        layout={{
                            title: { text: "Distribución del corrector de equidad" },
                            xaxis: { title: { text: "Delta equidad" } },
                            yaxis: { title: { text: "N pacientes" } },
                            autosize: true,
                            margin: { t: 50, r: 20, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "420px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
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