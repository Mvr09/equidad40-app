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
        return [...patients].sort((a, b) => Number(a.paciente_id) - Number(b.paciente_id));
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
        { componente: "IC 40%", valor: patient.ic * 0.4, raw: patient.ic },
        { componente: "IBE 30%", valor: patient.ibe * 0.3, raw: patient.ibe },
        { componente: "IE 10%", valor: patient.ie * 0.1, raw: patient.ie },
        { componente: "IS 20%", valor: patient.is * 0.2, raw: patient.is },
        { componente: "Delta", valor: patient.delta_equidad, raw: patient.delta_equidad }
    ];

    const flags = [
        patient.flag_barrera_transporte ? "Barrera transporte" : null,
        patient.flag_barrera_cuidador ? "Barrera cuidador" : null,
        patient.flag_barrera_idioma ? "Barrera idioma" : null,
        patient.flag_barrera_ruralidad ? "Ruralidad" : null,
        patient.flag_desplazamiento_largo ? "Desplazamiento largo" : null,
        patient.flag_vulnerabilidad_alta ? "Vulnerabilidad alta" : null,
        patient.flag_vulnerabilidad_muy_alta ? "Vulnerabilidad muy alta" : null
    ].filter(Boolean);

    return (
        <section className="stack">
            <div className="patient-hero">
                <div>
                    <div className="eyebrow">Ficha descriptiva</div>
                    <h2>Paciente {patient.paciente_id}</h2>
                    <p>
                        {patient.territorio} | {patient.ruralidad} | {patient.edad} anos | {humanize(patient.ruta_recomendada)}
                    </p>
                    <div className="patient-tags">
                        <span>{humanize(patient.prioridad_relativa_mvp)}</span>
                        <span>{humanize(patient.banda_ietp_descriptiva)}</span>
                        <span>Cluster {patient.cluster_perfil}</span>
                    </div>
                </div>

                <div className="patient-picker">
                    <label className="metric-label">Seleccionar paciente</label>
                    <select
                        className="select"
                        value={patient.paciente_id}
                        onChange={(event) => onSelectPatient(event.target.value)}
                    >
                        {sorted.map((p) => (
                            <option key={p.paciente_id} value={p.paciente_id}>
                                Paciente {p.paciente_id} | IET-P {fmtNumber(p.ietp)} | {humanize(p.ruta_recomendada)}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid-4">
                <MetricCard label="IET-P" value={fmtNumber(patient.ietp)} hint={`Base ${fmtNumber(patient.ietp_base_sin_delta)}`} />
                <MetricCard label="Ruta" value={humanize(patient.ruta_recomendada)} hint={`Base: ${humanize(patient.ruta_base_sin_delta)}`} />
                <MetricCard label="Delta equidad" value={fmtNumber(patient.delta_equidad)} hint={`${fmtNumber(patient.rank_shift_equidad, 0)} posiciones`} />
                <MetricCard label="Cluster" value={patient.cluster_perfil} hint={humanize(patient.cluster_label_descriptivo)} />
            </div>

            <div className="grid-2">
                <div className="card">
                    <h2 className="card-title">Explicacion descriptiva</h2>
                    <p className="patient-explanation">{patient.explicacion_descriptiva}</p>

                    <div className="patient-tags muted">
                        {flags.length > 0 ? flags.map((flag) => <span key={flag}>{flag}</span>) : <span>Sin flags destacados</span>}
                    </div>

                    <div className="detail-grid">
                        <div>
                            <div className="detail-label">Centro</div>
                            <div className="detail-value">{patient.centro}</div>
                        </div>
                        <div>
                            <div className="detail-label">Nivel educativo</div>
                            <div className="detail-value">{humanize(patient.nivel_educativo)}</div>
                        </div>
                        <div>
                            <div className="detail-label">Vulnerabilidad social</div>
                            <div className="detail-value">{fmtNumber(patient.vulnerabilidad_social)} ({humanize(patient.banda_vulnerabilidad)})</div>
                        </div>
                        <div>
                            <div className="detail-label">Barreras de acceso</div>
                            <div className="detail-value">{patient.n_barreras_acceso}</div>
                        </div>
                        <div>
                            <div className="detail-label">Distancia hospital</div>
                            <div className="detail-value">{fmtNumber(patient.distancia_hospital_km)} km</div>
                        </div>
                        <div>
                            <div className="detail-label">Accion descriptiva</div>
                            <div className="detail-value">{humanize(patient.accion_descriptiva)}</div>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <SafePlot
                        data={[{
                            x: contributions.map((c) => c.componente),
                            y: contributions.map((c) => c.valor),
                            type: "bar",
                            marker: { color: ["#2563eb", "#0f766e", "#d97706", "#4f46e5", "#be123c"] },
                            text: contributions.map((c) => fmtNumber(c.valor)),
                            textposition: "outside"
                        }]}
                        layout={{
                            title: { text: "Desglose ponderado del IET-P" },
                            yaxis: { title: { text: "Puntos aportados" } },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            autosize: true,
                            margin: { t: 50, r: 30, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "380px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <SafePlot
                        data={[{
                            type: "scatterpolar",
                            r: [patient.ic, patient.ibe, patient.ie, patient.is],
                            theta: ["IC", "IBE", "IE", "IS"],
                            fill: "toself",
                            marker: { color: "#0f766e" },
                            line: { color: "#0f766e" }
                        }]}
                        layout={{
                            title: { text: "Perfil de subindices" },
                            polar: { radialaxis: { visible: true, range: [0, 100] } },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            margin: { t: 50, r: 30, b: 30, l: 30 }
                        }}
                        style={{ width: "100%", height: "380px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>

                <div className="card">
                    <h2 className="card-title">Comparables sinteticos</h2>
                    <p className="card-subtitle">
                        Similaridad calculada con variables descriptivas normalizadas. No es prediccion clinica.
                    </p>
                    <div className="similar-grid">
                        {similar.map((p) => (
                            <button className="similar-card" key={p.paciente_id} type="button" onClick={() => onSelectPatient(p.paciente_id)}>
                                <span>Paciente {p.paciente_id}</span>
                                <strong>{fmtNumber(p.ietp)}</strong>
                                <small>{humanize(p.ruta_recomendada)}</small>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
