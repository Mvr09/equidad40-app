import type { Patient } from "../types";
import { fmtNumber, humanize } from "../lib/format";

type Props = {
    patients: Patient[];
    onSelectPatient?: (patientId: string) => void;
    limit?: number;
};

export function PatientTable({ patients, onSelectPatient, limit }: Props) {
    const shown = typeof limit === "number" ? patients.slice(0, limit) : patients;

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
                    <th>Acción</th>
                </tr>
                </thead>
                <tbody>
                {shown.map((p) => (
                    <tr
                        key={p.paciente_id}
                        className={onSelectPatient ? "clickable-row" : ""}
                        onClick={() => onSelectPatient?.(p.paciente_id)}
                    >
                        <td><strong>{p.paciente_id}</strong></td>
                        <td>{fmtNumber(p.ietp)}</td>
                        <td>{humanize(p.ruta_recomendada)}</td>
                        <td>{p.territorio}</td>
                        <td>{p.ruralidad}</td>
                        <td>{fmtNumber(p.ic)}</td>
                        <td>{fmtNumber(p.is)}</td>
                        <td>{fmtNumber(p.delta_equidad)}</td>
                        <td>{p.cluster_perfil}</td>
                        <td>{humanize(p.accion_descriptiva)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}