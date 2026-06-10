import { useEffect, useMemo, useState } from "react";
import { MetricCard } from "../components/MetricCard";
import { PatientHistoryFlow } from "../components/PatientHistoryFlow";
import { PatientRadar } from "../components/PatientRadar";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    allPatients: Patient[];
    selectedPatientId: string | null;
    onSelectPatient: (patientId: string) => void;
};

type Perspective = "territorio" | "cluster" | "accion";

export function PatientPage({
    patients,
    allPatients,
    selectedPatientId,
    onSelectPatient
}: Props) {
    const [perspective, setPerspective] = useState<Perspective>("cluster");
    const [patientQuery, setPatientQuery] = useState(selectedPatientId ?? "");

    useEffect(() => {
        if (selectedPatientId) setPatientQuery(selectedPatientId);
    }, [selectedPatientId]);

    const sorted = useMemo(() => {
        return [...patients].sort((a, b) => a.paciente_id.localeCompare(b.paciente_id));
    }, [patients]);

    const patient =
        allPatients.find((item) => item.paciente_id === selectedPatientId) ??
        allPatients.find((item) => item.paciente_id === patientQuery.trim()) ??
        sorted[0];

    if (!patient) {
        return <div className="card">No hay pacientes con los filtros actuales.</div>;
    }

    const comparisonPatients = allPatients.filter((item) => {
        if (perspective === "territorio") return item.territorio === patient.territorio;
        if (perspective === "accion") return item.accion_descriptiva === patient.accion_descriptiva;
        return item.cluster_perfil === patient.cluster_perfil;
    });

    const similarIds = patient.pacientes_similares_top5.split("|").filter(Boolean);
    const similar = allPatients.filter((item) => similarIds.includes(String(item.paciente_id)));

    const contributions = [
        { componente: "IC 40%", valor: patient.ic * 0.4 },
        { componente: "IBE 30%", valor: patient.ibe * 0.3 },
        { componente: "IE 10%", valor: patient.ie * 0.1 },
        { componente: "IS 20%", valor: patient.is * 0.2 },
        { componente: "Delta", valor: patient.delta_equidad }
    ];

    return (
        <section className="stack">
            <div className="card patient-hero">
                <div>
                    <span className="insight-kicker">Ficha descriptiva</span>
                    <h2>Paciente {patient.paciente_id}</h2>
                    <p>
                        La ficha mantiene el paciente seleccionado y cambia solo la perspectiva de comparacion.
                    </p>
                </div>

                <div className="perspective-controls">
                    <label>
                        Buscar paciente
                        <input
                            className="input"
                            list="patient-options"
                            placeholder="Escribe ID de paciente"
                            value={patientQuery}
                            onChange={(event) => setPatientQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                    const match = allPatients.find((item) => item.paciente_id === patientQuery.trim());
                                    if (match) onSelectPatient(match.paciente_id);
                                }
                            }}
                        />
                        <datalist id="patient-options">
                            {allPatients.map((item) => (
                                <option key={item.paciente_id} value={item.paciente_id}>
                                    IET-P {fmtNumber(item.ietp)} - {humanize(item.ruta_recomendada)}
                                </option>
                            ))}
                        </datalist>
                    </label>
                    <button
                        className="secondary-action"
                        type="button"
                        onClick={() => {
                            const match = allPatients.find((item) => item.paciente_id === patientQuery.trim());
                            if (match) onSelectPatient(match.paciente_id);
                        }}
                    >
                        Abrir paciente
                    </button>
                    <label>
                        Perspectiva
                        <select
                            className="select"
                            value={perspective}
                            onChange={(event) => setPerspective(event.target.value as Perspective)}
                        >
                            <option value="territorio">Su comunidad / territorio</option>
                            <option value="cluster">Su segmento / cluster</option>
                            <option value="accion">Su accion descriptiva</option>
                        </select>
                    </label>
                    <span>{comparisonPatients.length} pacientes comparables</span>
                </div>
            </div>

            <div className="grid-4">
                <MetricCard label="IET-P" value={fmtNumber(patient.ietp)} tone="blue" />
                <MetricCard label="Ruta" value={humanize(patient.ruta_recomendada)} tone="green" />
                <MetricCard label="Delta equidad" value={fmtNumber(patient.delta_equidad)} tone="yellow" />
                <MetricCard label="Cluster" value={patient.cluster_perfil} hint={humanize(patient.cluster_label_descriptivo)} tone="slate" />
            </div>

            <div className="grid-2">
                <div className="card">
                    <h2 className="card-title">Explicacion descriptiva</h2>
                    <p className="patient-explanation">{patient.explicacion_descriptiva}</p>

                    <div className="detail-grid">
                        <div><div className="detail-label">Territorio</div><div className="detail-value">{patient.territorio}</div></div>
                        <div><div className="detail-label">Ruralidad</div><div className="detail-value">{patient.ruralidad}</div></div>
                        <div><div className="detail-label">Vulnerabilidad social</div><div className="detail-value">{fmtNumber(patient.vulnerabilidad_social)}</div></div>
                        <div><div className="detail-label">Barreras de acceso</div><div className="detail-value">{patient.n_barreras_acceso}</div></div>
                        <div><div className="detail-label">Motivos delta</div><div className="detail-value">{humanize(patient.motivos_delta_equidad)}</div></div>
                        <div><div className="detail-label">Accion descriptiva</div><div className="detail-value">{humanize(patient.accion_descriptiva)}</div></div>
                    </div>
                </div>

                <div className="card">
                    <PatientRadar
                        patient={patient}
                        comparisonPatients={comparisonPatients}
                        title={`Paciente vs medoide de ${perspective}`}
                    />
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <SafePlot
                        data={[{ x: contributions.map((item) => item.componente), y: contributions.map((item) => item.valor), type: "bar", marker: { color: "#2563eb" } }]}
                        layout={{ title: { text: "Desglose del IET-P" }, autosize: true, margin: { t: 50, r: 20, b: 50, l: 50 } }}
                        style={{ width: "100%", height: "360px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>

                <div className="card">
                    <PatientHistoryFlow patient={patient} />
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">Pacientes sinteticos similares</h2>
                <p className="card-subtitle">
                    Similaridad calculada con variables descriptivas normalizadas. No es prediccion clinica.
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
                        {similar.map((item) => (
                            <tr key={item.paciente_id} className="clickable-row" onClick={() => onSelectPatient(item.paciente_id)}>
                                <td><strong>{item.paciente_id}</strong></td>
                                <td>{fmtNumber(item.ietp)}</td>
                                <td>{humanize(item.ruta_recomendada)}</td>
                                <td>{humanize(item.cluster_label_descriptivo)}</td>
                                <td>{fmtNumber(item.ic)}</td>
                                <td>{fmtNumber(item.is)}</td>
                                <td>{fmtNumber(item.vulnerabilidad_social)}</td>
                                <td>{fmtNumber(item.delta_equidad)}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}
