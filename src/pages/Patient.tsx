import { useMemo } from "react";
import { MetricCard } from "../components/MetricCard";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    allPatients: Patient[];
    selectedPatientId: string | null;
    onSelectPatient: (patientId: string) => void;
};

export function PatientPage({
                                patients,
                                allPatients,
                                selectedPatientId,
                                onSelectPatient
                            }: Props) {
    const sorted = useMemo(() => {
        return [...patients].sort((a, b) => a.paciente_id.localeCompare(b.paciente_id));
    }, [patients]);

    const patient =
        sorted.find((p) => p.paciente_id === selectedPatientId) ??
        sorted[0];

    if (!patient) {
        return <div className="card">No hay pacientes con los filtros actuales.</div>;
    }

    const similarIds = patient.pacientes_similares_top5.split("|").filter(Boolean);
    const similar = allPatients.filter((p) => similarIds.includes(String(p.paciente_id)));

    const contributions = [
        { componente: "IC 40%", valor: patient.ic * 0.4 },
        { componente: "IBE 30%", valor: patient.ibe * 0.3 },
        { componente: "IE 10%", valor: patient.ie * 0.1 },
        { componente: "IS 20%", valor: patient.is * 0.2 },
        { componente: "Delta", valor: patient.delta_equidad }
    ];

    return (
        <section className="stack">
            <div className="card">
                <label className="metric-label">Seleccionar paciente</label>
                <select
                    className="select"
                    style={{ width: "100%", marginTop: 8 }}
                    value={patient.paciente_id}
                    onChange={(event) => onSelectPatient(event.target.value)}
                >
                    {sorted.map((p) => (
                        <option key={p.paciente_id} value={p.paciente_id}>
                            Paciente {p.paciente_id} · IET-P {fmtNumber(p.ietp)} · {humanize(p.ruta_recomendada)}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid-4">
                <MetricCard label="IET-P" value={fmtNumber(patient.ietp)} />
                <MetricCard label="Ruta" value={humanize(patient.ruta_recomendada)} />
                <MetricCard label="Delta equidad" value={fmtNumber(patient.delta_equidad)} />
                <MetricCard label="Cluster" value={patient.cluster_perfil} hint={humanize(patient.cluster_label_descriptivo)} />
            </div>

            <div className="grid-2">
                <div className="card">
                    <h2 className="card-title">Explicación descriptiva</h2>
                    <p className="patient-explanation">{patient.explicacion_descriptiva}</p>

                    <div className="detail-grid">
                        <div>
                            <div className="detail-label">Territorio</div>
                            <div className="detail-value">{patient.territorio}</div>
                        </div>
                        <div>
                            <div className="detail-label">Ruralidad</div>
                            <div className="detail-value">{patient.ruralidad}</div>
                        </div>
                        <div>
                            <div className="detail-label">Vulnerabilidad social</div>
                            <div className="detail-value">{fmtNumber(patient.vulnerabilidad_social)}</div>
                        </div>
                        <div>
                            <div className="detail-label">Barreras de acceso</div>
                            <div className="detail-value">{patient.n_barreras_acceso}</div>
                        </div>
                        <div>
                            <div className="detail-label">Motivos delta</div>
                            <div className="detail-value">{humanize(patient.motivos_delta_equidad)}</div>
                        </div>
                        <div>
                            <div className="detail-label">Acción descriptiva</div>
                            <div className="detail-value">{humanize(patient.accion_descriptiva)}</div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <SafePlot
                        data={[
                            {
                                x: contributions.map((c) => c.componente),
                                y: contributions.map((c) => c.valor),
                                type: "bar"
                            }
                        ]}
                        layout={{
                            title: { text: "Desglose del IET-P" },
                            autosize: true,
                            margin: { t: 50, r: 20, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "380px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">Pacientes sintéticos similares</h2>
                <p className="card-subtitle">
                    Similaridad calculada con variables descriptivas normalizadas. No es predicción clínica.
                </p>

                <div className="table-wrap">
                    <table className="table">
                        <thead>
                        <tr>
                            <th>Paciente</th>
                            <th>IET-P</th>
                            <th>Ruta</th>
                            <th>Cluster</th>
                            <th>IC</th>
                            <th>IS</th>
                            <th>Vulnerabilidad</th>
                            <th>Delta</th>
                        </tr>
                        </thead>
                        <tbody>
                        {similar.map((p) => (
                            <tr key={p.paciente_id} className="clickable-row" onClick={() => onSelectPatient(p.paciente_id)}>
                                <td><strong>{p.paciente_id}</strong></td>
                                <td>{fmtNumber(p.ietp)}</td>
                                <td>{humanize(p.ruta_recomendada)}</td>
                                <td>{humanize(p.cluster_label_descriptivo)}</td>
                                <td>{fmtNumber(p.ic)}</td>
                                <td>{fmtNumber(p.is)}</td>
                                <td>{fmtNumber(p.vulnerabilidad_social)}</td>
                                <td>{fmtNumber(p.delta_equidad)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}