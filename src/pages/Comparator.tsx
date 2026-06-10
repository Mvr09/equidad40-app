import { UserRound } from "lucide-react";
import { PatientRadar } from "../components/PatientRadar";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

export function Comparator({ patients, onSelectPatient }: Props) {
    const selected = [...patients]
        .sort((a, b) => {
            if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva) {
                return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
            }
            return b.ietp - a.ietp;
        })
        .slice(0, 3);

    return (
        <section className="stack">
            <div className="card">
                <h2 className="card-title">Comparador de expedientes</h2>
                <p className="card-subtitle">
                    Tres expedientes priorizados en paralelo para entender de un vistazo por que entran en la cola.
                </p>
            </div>

            <div className="case-grid">
                {selected.map((patient, index) => {
                    const group = patients.filter((item) => item.cluster_perfil === patient.cluster_perfil);
                    return (
                        <button
                            className="case-card"
                            key={patient.paciente_id}
                            type="button"
                            onClick={() => onSelectPatient(patient.paciente_id)}
                        >
                            <div className="case-header">
                                <div className="case-avatar"><UserRound size={26} /></div>
                                <div>
                                    <h3>Paciente {patient.paciente_id}</h3>
                                    <span>{humanize(patient.ruta_recomendada)}</span>
                                </div>
                                <div className="case-priority">
                                    <strong>#{index + 1}</strong>
                                    <span>{fmtNumber(patient.ietp)}</span>
                                </div>
                            </div>

                            <div className="case-data">
                                <div><span>Nombre</span><strong>Paciente {patient.paciente_id}</strong></div>
                                <div><span>NSS</span><strong>SNS-{String(patient.paciente_id).padStart(6, "0")}</strong></div>
                                <div><span>Sexo</span><strong>{patient.sexo}</strong></div>
                                <div><span>Cluster</span><strong>{humanize(patient.cluster_label_descriptivo)}</strong></div>
                            </div>

                            <PatientRadar patient={patient} comparisonPatients={group} height={230} compact />
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

