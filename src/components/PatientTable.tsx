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
        <div className="mt-4 overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                <thead>
                <tr>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Paciente</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">IET-P</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Ruta</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Territorio</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Ruralidad</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">IC</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">IS</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Delta</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Cluster</th>
                    <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">Acción</th>
                </tr>
                </thead>
                <tbody>
                {shown.map((patient) => (
                    <tr
                        key={patient.paciente_id}
                        className={onSelectPatient ? "cursor-pointer transition hover:bg-[rgba(216,231,222,0.24)]" : ""}
                        onClick={() => onSelectPatient?.(patient.paciente_id)}
                    >
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top"><strong>{patient.paciente_id}</strong></td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{fmtNumber(patient.ietp)}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{humanize(patient.ruta_recomendada)}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{patient.territorio}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{patient.ruralidad}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{fmtNumber(patient.ic)}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{fmtNumber(patient.is)}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{fmtNumber(patient.delta_equidad)}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{patient.cluster_perfil}</td>
                        <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-top">{humanize(patient.accion_descriptiva)}</td>
                    </tr>
                ))}
                </tbody>
            </table>
        </div>
    );
}
