import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Patient } from "../types";
import { fmtNumber, humanize } from "../lib/format";
import { patientName } from "../lib/names";

const PAGE_SIZE = 20;

type Props = {
    patients: Patient[];
    onSelectPatient?: (patientId: string) => void;
    limit?: number;
};

export function PatientTable({ patients, onSelectPatient, limit }: Props) {
    const source = typeof limit === "number" ? patients.slice(0, limit) : patients;
    const totalPages = Math.max(1, Math.ceil(source.length / PAGE_SIZE));
    const [page, setPage] = useState(0);
    const shown = source.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

    return (
        <div className="mt-4">
            <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                    <thead>
                    <tr>
                        <th className="border-b border-[color:var(--color-clinic-border)] px-3 py-3 font-medium whitespace-nowrap text-[color:var(--color-clinic-soft)]">#</th>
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
                    {shown.map((patient, idx) => (
                        <tr
                            key={patient.paciente_id}
                            className={onSelectPatient ? "cursor-pointer transition hover:bg-[rgba(216,231,222,0.24)]" : ""}
                            onClick={() => onSelectPatient?.(patient.paciente_id)}
                        >
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle text-[color:var(--color-clinic-soft)] text-xs">{page * PAGE_SIZE + idx + 1}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">
                                <span className="font-semibold text-[color:var(--color-clinic-ink)]">{patientName(patient.paciente_id, patient.sexo)}</span>
                                <span className="ml-2 text-[10px] text-[color:var(--color-clinic-soft)]">#{patient.paciente_id}</span>
                            </td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle font-semibold text-[color:var(--color-clinic-green)]">{fmtNumber(patient.ietp)}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{humanize(patient.ruta_recomendada)}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{patient.territorio}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{patient.ruralidad}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{fmtNumber(patient.ic)}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{fmtNumber(patient.is)}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{fmtNumber(patient.delta_equidad)}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{patient.cluster_perfil}</td>
                            <td className="border-b border-[rgba(59,71,67,0.08)] px-3 py-3 align-middle">{humanize(patient.accion_descriptiva)}</td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between gap-4 text-sm">
                    <span className="text-[color:var(--color-clinic-soft)]">
                        {page * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE + PAGE_SIZE, source.length)} de {source.length} pacientes
                    </span>
                    <div className="flex items-center gap-1">
                        <button
                            disabled={page === 0}
                            onClick={() => setPage(p => p - 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--color-clinic-border)] text-[color:var(--color-clinic-ink)] transition hover:bg-[color:var(--color-clinic-green-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft size={14} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                onClick={() => setPage(i)}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition ${
                                    i === page
                                        ? "bg-[color:var(--color-clinic-green)] text-white"
                                        : "border border-[color:var(--color-clinic-border)] text-[color:var(--color-clinic-ink)] hover:bg-[color:var(--color-clinic-green-soft)]"
                                }`}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            disabled={page === totalPages - 1}
                            onClick={() => setPage(p => p + 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[color:var(--color-clinic-border)] text-[color:var(--color-clinic-ink)] transition hover:bg-[color:var(--color-clinic-green-soft)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronRight size={14} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
