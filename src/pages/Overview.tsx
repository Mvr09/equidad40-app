import { MetricCard } from "../components/MetricCard";
import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

function mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((acc, value) => acc + value, 0) / values.length;
}

function counts(values: string[]): Record<string, number> {
    return values.reduce<Record<string, number>>((acc, value) => {
        acc[value] = (acc[value] ?? 0) + 1;
        return acc;
    }, {});
}

export function Overview({ patients, onSelectPatient }: Props) {
    const rutas = counts(patients.map((p) => p.ruta_recomendada));
    const topRevision = patients.filter((p) => p.cohorte_top_revision).length;
    const conDelta = patients.filter((p) => p.delta_equidad > 0).length;
    const cambiosRuta = patients.filter((p) => p.cohorte_cambio_por_equidad).length;

    const ranking = [...patients].sort((a, b) => {
        if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva) {
            return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
        }
        return b.ietp - a.ietp;
    });

    return (
        <section className="stack">
            <div className="grid-4">
                <MetricCard label="Pacientes" value={patients.length} />
                <MetricCard label="IET-P medio" value={fmtNumber(mean(patients.map((p) => p.ietp)))} />
                <MetricCard label="Top revisión" value={topRevision} />
                <MetricCard label="Cambios por equidad" value={cambiosRuta} hint={`${conDelta} pacientes con delta > 0`} />
            </div>

            <div className="grid-2">
                <div className="card">
                    <SafePlot
                        data={[
                            {
                                x: patients.map((p) => p.ietp),
                                type: "histogram",
                                nbinsx: 20
                            }
                        ]}
                        layout={{
                            title: { text: "Distribución descriptiva del IET-P" },
                            autosize: true,
                            margin: { t: 50, r: 20, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "360px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>

                <div className="card">
                    <SafePlot
                        data={[
                            {
                                x: Object.keys(rutas),
                                y: Object.values(rutas),
                                type: "bar"
                            }
                        ]}
                        layout={{
                            title: { text: "Rutas recomendadas" },
                            autosize: true,
                            margin: { t: 50, r: 20, b: 100, l: 50 }
                        }}
                        style={{ width: "100%", height: "360px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">Cola descriptiva de revisión</h2>
                <p className="card-subtitle">
                    Orden operativo para revisión humana. No es una predicción ni decisión clínica automática.
                </p>
                <PatientTable patients={ranking} limit={25} onSelectPatient={onSelectPatient} />
            </div>
        </section>
    );
}