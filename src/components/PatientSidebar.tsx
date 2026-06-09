import { fmtNumber } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    primaryPatientId: string | null;
    secondaryPatientId: string | null;
    compareMode: boolean;
    onSelectPrimary: (patientId: string) => void;
    onSelectSecondary: (patientId: string) => void;
};

export function PatientSidebar({
    patients,
    primaryPatientId,
    secondaryPatientId,
    compareMode,
    onSelectPrimary,
    onSelectSecondary
}: Props) {
    return (
        <div className="grid content-start gap-3 overflow-auto pr-1">
            {patients.map((patient, index) => {
                const isPrimary = patient.paciente_id === primaryPatientId;
                const isSecondary = patient.paciente_id === secondaryPatientId;

                return (
                    <article key={patient.paciente_id} className="grid gap-2">
                        <button
                            className={`rounded-[18px] border px-4 py-4 text-left transition hover:-translate-y-0.5 ${
                                isPrimary || isSecondary
                                    ? "border-white/20 bg-white/16 shadow-[inset_0_0_0_1px_rgba(255,250,244,0.18)]"
                                    : "border-white/8 bg-white/6"
                            }`}
                            type="button"
                            onClick={() => onSelectPrimary(patient.paciente_id)}
                        >
                            <div className="flex flex-wrap gap-2 text-xs text-stone-200/75">
                                <span>#{index + 1}</span>
                                <span>{patient.ruta_recomendada.replace(/_/g, " ")}</span>
                            </div>
                            <strong className="mt-1 block text-lg">Paciente {patient.paciente_id}</strong>
                            <div className="mt-2 flex flex-wrap gap-2 text-sm text-stone-200/75">
                                <span>IET-P {fmtNumber(patient.ietp)}</span>
                                <span>{patient.sexo}</span>
                                <span>{patient.edad} años</span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <span className="inline-flex rounded-full bg-[rgba(216,231,222,0.24)] px-2.5 py-1 text-xs">
                                    {patient.prioridad_relativa_mvp.replace(/_/g, " ")}
                                </span>
                                <span className="inline-flex rounded-full bg-white/10 px-2.5 py-1 text-xs">
                                    {patient.cluster_label_descriptivo.replace(/_/g, " ")}
                                </span>
                            </div>
                        </button>

                        {compareMode ? (
                            <button
                                className={`rounded-2xl px-3 py-2 text-sm text-white transition hover:-translate-y-0.5 ${
                                    isSecondary ? "bg-white/20" : "bg-white/8"
                                }`}
                                type="button"
                                onClick={() => onSelectSecondary(patient.paciente_id)}
                            >
                                {isSecondary ? "En vista B" : "Abrir en B"}
                            </button>
                        ) : null}
                    </article>
                );
            })}
        </div>
    );
}
