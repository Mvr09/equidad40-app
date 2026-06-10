import { useMemo, useState } from "react";
import { UserRound } from "lucide-react";
import { PatientRadar } from "../components/PatientRadar";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

export function Comparator({ patients, onSelectPatient }: Props) {
    const queue = useMemo(() => {
        return [...patients].sort((a, b) => {
            if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva) {
                return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
            }
            return b.ietp - a.ietp;
        });
    }, [patients]);

    const [compareCount, setCompareCount] = useState(2);
    const [selectedIds, setSelectedIds] = useState<string[]>(() => queue.slice(0, 4).map((patient) => patient.paciente_id));

    const selected = selectedIds
        .slice(0, compareCount)
        .map((id) => patients.find((patient) => patient.paciente_id === id))
        .filter((patient): patient is Patient => Boolean(patient));

    const reference = selected[0] ?? queue[0];
    const similarIds = reference?.pacientes_similares_top5.split("|").filter(Boolean) ?? [];
    const suggestions = [
        ...(reference ? [reference] : []),
        ...similarIds.map((id) => patients.find((patient) => patient.paciente_id === id)).filter((patient): patient is Patient => Boolean(patient)),
        ...queue
    ].filter((patient, index, array) => array.findIndex((item) => item.paciente_id === patient.paciente_id) === index).slice(0, 8);

    function updateSelection(position: number, patientId: string) {
        setSelectedIds((current) => {
            const next = [...current];
            next[position] = patientId;
            return next;
        });
    }

    function changeCompareCount(nextCount: number) {
        setCompareCount(nextCount);
        setSelectedIds((current) => {
            const next = [...current];
            queue.slice(0, nextCount).forEach((patient, index) => {
                if (!next[index]) next[index] = patient.paciente_id;
            });
            return next.slice(0, 4);
        });
    }

    return (
        <section className="stack">
            <div className="card">
                <h2 className="card-title">Comparador de expedientes</h2>
                <p className="card-subtitle">
                    Elige si quieres comparar 2, 3 o 4 pacientes y ajusta cada expediente.
                </p>

                <div className="compare-count">
                    {[2, 3, 4].map((count) => (
                        <button
                            className={compareCount === count ? "active" : ""}
                            key={count}
                            type="button"
                            onClick={() => changeCompareCount(count)}
                        >
                            {count} pacientes
                        </button>
                    ))}
                </div>

                <div className="compare-controls">
                    {Array.from({ length: compareCount }, (_, position) => (
                        <label key={position}>
                            Paciente {position + 1}
                            <select
                                className="select"
                                value={selectedIds[position] ?? ""}
                                onChange={(event) => updateSelection(position, event.target.value)}
                            >
                                {queue.map((patient) => (
                                    <option key={patient.paciente_id} value={patient.paciente_id}>
                                        {patient.paciente_id} - IET-P {fmtNumber(patient.ietp)} - {humanize(patient.ruta_recomendada)}
                                    </option>
                                ))}
                            </select>
                        </label>
                    ))}
                </div>

                <div className="suggestion-row">
                    <span>Similares sugeridos</span>
                    {suggestions.map((patient) => (
                        <button key={patient.paciente_id} type="button" onClick={() => updateSelection(0, patient.paciente_id)}>
                            Paciente {patient.paciente_id}
                        </button>
                    ))}
                </div>
            </div>

            <div className="case-grid">
                {selected.map((patient, index) => {
                    const group = patients.filter((item) => item.cluster_perfil === patient.cluster_perfil);
                    return (
                        <article
                            className="case-card"
                            key={patient.paciente_id}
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
                                <div><span>ID</span><strong>{patient.paciente_id}</strong></div>
                                <div><span>Sexo</span><strong>{patient.sexo}</strong></div>
                                <div><span>Edad</span><strong>{patient.edad}</strong></div>
                                <div><span>Territorio</span><strong>{patient.territorio}</strong></div>
                                <div><span>Cluster</span><strong>{humanize(patient.cluster_label_descriptivo)}</strong></div>
                                <div><span>Accion</span><strong>{humanize(patient.accion_descriptiva)}</strong></div>
                            </div>

                            <PatientRadar patient={patient} comparisonPatients={group} height={230} compact />

                            <button className="secondary-action" type="button" onClick={() => onSelectPatient(patient.paciente_id)}>
                                Abrir ficha
                            </button>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
