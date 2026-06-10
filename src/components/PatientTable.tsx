import type { Patient } from "../types";
import { fmtNumber, humanize } from "../lib/format";

type Props = {
    patients: Patient[];
    onSelectPatient?: (patientId: string) => void;
    limit?: number;
    variant?: "compact" | "full";
};

function signalSummary(patient: Patient): string {
    const signals = [
        patient.ruralidad === "rural" ? "rural" : "",
        patient.n_barreras_acceso > 0 ? `${patient.n_barreras_acceso} barreras` : "",
        patient.delta_equidad > 0 ? `delta +${fmtNumber(patient.delta_equidad)}` : "",
        patient.outlier_perfil ? "perfil atipico" : ""
    ].filter(Boolean);

    return signals.length ? signals.join(" · ") : "sin alertas relevantes";
}

export function PatientTable({ patients, onSelectPatient, limit, variant = "compact" }: Props) {
    const shown = typeof limit === "number" ? patients.slice(0, limit) : patients;

    if (variant === "full") {
        return (
            <div className="table-wrap">
                <table className="table">
                    <thead>
                    <tr>
                        <th>Paciente</th>
                        <th>IET-P</th>
                        <th>Ruta</th>
                        <th>Territorio</th>
                        <th>Ruralidad</th>
                        <th>IC</th>
                        <th>IS</th>
                        <th>Delta</th>
                        <th>Cluster</th>
                        <th>Accion</th>
                    </tr>
                    </thead>
                    <tbody>
                    {shown.map((patient) => (
                        <tr
                            key={patient.paciente_id}
                            className={onSelectPatient ? "clickable-row" : ""}
                            onClick={() => onSelectPatient?.(patient.paciente_id)}
                        >
                            <td><strong>{patient.paciente_id}</strong></td>
                            <td>{fmtNumber(patient.ietp)}</td>
                            <td>{humanize(patient.ruta_recomendada)}</td>
                            <td>{patient.territorio}</td>
                            <td>{patient.ruralidad}</td>
                            <td>{fmtNumber(patient.ic)}</td>
                            <td>{fmtNumber(patient.is)}</td>
                            <td>{fmtNumber(patient.delta_equidad)}</td>
                            <td>{patient.cluster_perfil}</td>
                            <td>{humanize(patient.accion_descriptiva)}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        );
    }

    return (
        <div className="table-wrap">
            <table className="table table-compact">
                <thead>
                <tr>
                    <th>Paciente</th>
                    <th>Prioridad</th>
                    <th>IET-P</th>
                    <th>Ruta</th>
                    <th>Senales clave</th>
                    <th>Accion</th>
                </tr>
                </thead>
                <tbody>
                {shown.map((patient) => (
                    <tr
                        key={patient.paciente_id}
                        className={onSelectPatient ? "clickable-row" : ""}
                        onClick={() => onSelectPatient?.(patient.paciente_id)}
                    >
                        <td><strong>{patient.paciente_id}</strong></td>
                        <td><span className="badge badge-strong">{patient.prioridad_accion_descriptiva}</span></td>
                        <td>{fmtNumber(patient.ietp)}</td>
                        <td>{humanize(patient.ruta_recomendada)}</td>
                        <td className="text-muted">{signalSummary(patient)}</td>
                        <td>{humanize(patient.accion_descriptiva)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
