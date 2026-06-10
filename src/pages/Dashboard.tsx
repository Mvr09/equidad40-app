import { AlertStrip } from "../components/AlertStrip";
import { MetricCard } from "../components/MetricCard";
import { GovernancePanel } from "../components/GovernancePanel";
import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber, humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
    onNavigate: (view: "overview" | "equity" | "data") => void;
};

function mean(values: number[]): number {
    const clean = values.filter(Number.isFinite);
    if (clean.length === 0) return 0;
    return clean.reduce((acc, value) => acc + value, 0) / clean.length;
}

function countBy<T extends string | number>(values: T[]): Record<string, number> {
    return values.reduce<Record<string, number>>((acc, value) => {
        const key = String(value || "sin_dato");
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
    }, {});
}

function topTerritories(patients: Patient[]) {
    const grouped = new Map<string, Patient[]>();
    for (const patient of patients) {
        const key = patient.territorio || "Sin territorio";
        grouped.set(key, [...(grouped.get(key) ?? []), patient]);
    }

    return Array.from(grouped.entries())
        .map(([territorio, rows]) => ({
            territorio,
            ietp: mean(rows.map((p) => p.ietp)),
            vulnerabilidad: mean(rows.map((p) => p.vulnerabilidad_social)),
            barreras: mean(rows.map((p) => p.n_barreras_acceso))
        }))
        .sort((a, b) => b.ietp - a.ietp);
}

export function Dashboard({ patients, onSelectPatient, onNavigate }: Props) {
    const total = patients.length;
    const topRevision = patients.filter((p) => p.cohorte_top_revision).length;
    const cambioRuta = patients.filter((p) => p.cohorte_cambio_por_equidad).length;
    const rural = patients.filter((p) => p.ruralidad === "rural").length;
    const territorios = topTerritories(patients);
    const rutas = countBy(patients.map((p) => humanize(p.ruta_recomendada)));
    const deltas = countBy(patients.map((p) => p.delta_equidad));
    const clusters = Array.from(new Set(patients.map((p) => p.cluster_label_descriptivo))).sort();

    const barrierCounts = [
        { label: "Transporte", value: patients.filter((p) => p.flag_barrera_transporte).length },
        { label: "Cuidador", value: patients.filter((p) => p.flag_barrera_cuidador).length },
        { label: "Idioma", value: patients.filter((p) => p.flag_barrera_idioma).length },
        { label: "Ruralidad", value: patients.filter((p) => p.flag_barrera_ruralidad).length },
        { label: "Desplazamiento largo", value: patients.filter((p) => p.flag_desplazamiento_largo).length }
    ];
    const mainBarrier = [...barrierCounts].sort((a, b) => b.value - a.value)[0];
    const territoryToWatch = territorios[0];

    const cohortAlerts = [
        { label: "Top revision", value: topRevision },
        { label: "Cambio por equidad", value: cambioRuta },
        { label: "Subida ranking", value: patients.filter((p) => p.cohorte_subida_ranking_equidad).length },
        { label: "IC alto sin ruta prioritaria", value: patients.filter((p) => p.cohorte_ic_alto_sin_ruta_prioritaria).length },
        { label: "Barreras baja prioridad", value: patients.filter((p) => p.cohorte_barreras_baja_prioridad).length },
        { label: "Carga social alta", value: patients.filter((p) => p.cohorte_carga_social_alta).length }
    ].sort((a, b) => a.value - b.value);

    const clusterTraces = clusters.map((cluster) => {
        const subset = patients.filter((p) => p.cluster_label_descriptivo === cluster);
        return {
            x: subset.map((p) => p.pca_x),
            y: subset.map((p) => p.pca_y),
            customdata: subset.map((p) => p.paciente_id),
            text: subset.map((p) =>
                `Paciente ${p.paciente_id}<br>IET-P ${fmtNumber(p.ietp)}<br>` +
                `Ruta ${humanize(p.ruta_recomendada)}<br>${humanize(p.cluster_label_descriptivo)}`
            ),
            hoverinfo: "text",
            mode: "markers",
            type: "scatter",
            name: humanize(cluster)
        };
    });

    const clinicalQueue = [...patients].sort((a, b) => {
        if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva) {
            return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
        }
        return b.ietp - a.ietp;
    });

    return (
        <section className="stack">
            <AlertStrip patients={patients} onSelectView={onNavigate} />

            <div className="grid-6 compact-metrics">
                <MetricCard label="Pacientes" value={total} tone="blue" />
                <MetricCard label="IET-P medio" value={fmtNumber(mean(patients.map((p) => p.ietp)))} tone="green" />
                <MetricCard label="Top revision" value={topRevision} tone="red" hint="requieren lectura clinica" />
                <MetricCard label="Cambios por equidad" value={cambioRuta} tone="yellow" />
                <MetricCard label="Ruralidad" value={`${fmtNumber(total ? (rural / total) * 100 : 0, 0)}%`} tone="blue" />
                <MetricCard label="Barrera principal" value={mainBarrier?.label ?? "-"} tone="slate" hint={`${mainBarrier?.value ?? 0} pacientes`} />
            </div>

            <div className="insight-grid">
                <div className="insight-card">
                    <span className="insight-kicker">Que mirar primero</span>
                    <strong>{topRevision} pacientes en cola prioritaria</strong>
                    <p>Ordenados por prioridad descriptiva e IET-P para revision humana.</p>
                </div>
                <div className="insight-card">
                    <span className="insight-kicker">Donde puede haber inequidad</span>
                    <strong>{cambioRuta} cambios de ruta por equidad</strong>
                    <p>El corrector cambia la recomendacion operativa en estos casos.</p>
                </div>
                <div className="insight-card">
                    <span className="insight-kicker">Territorio a observar</span>
                    <strong>{territoryToWatch?.territorio ?? "Sin dato"}</strong>
                    <p>IET-P medio {fmtNumber(territoryToWatch?.ietp ?? 0)}; barreras medias {fmtNumber(territoryToWatch?.barreras ?? 0)}.</p>
                </div>
            </div>

            <details className="governance-disclosure">
                <summary>Ver criterios de uso responsable</summary>
                <GovernancePanel patients={patients} />
            </details>

            <div className="grid-2 wide-left">
                <div className="card">
                    <h2 className="card-title">Mapa clinico-social</h2>
                    <p className="card-subtitle">Cruza necesidad clinica, desventaja social, barreras y ruta recomendada.</p>
                    <SafePlot
                        data={[
                            {
                                x: patients.map((p) => p.ic),
                                y: patients.map((p) => p.is),
                                marker: {
                                    size: patients.map((p) => Math.max(7, 6 + p.n_barreras_acceso * 4)),
                                    color: patients.map((p) => p.ietp),
                                    colorscale: "Viridis",
                                    showscale: true,
                                    colorbar: { title: "IET-P" },
                                    line: { color: "white", width: 0.6 }
                                },
                                text: patients.map((p) =>
                                    `Paciente ${p.paciente_id}<br>IET-P ${fmtNumber(p.ietp)}<br>` +
                                    `Ruta ${humanize(p.ruta_recomendada)}<br>Barreras ${p.n_barreras_acceso}<br>` +
                                    `Territorio ${p.territorio}`
                                ),
                                customdata: patients.map((p) => p.paciente_id),
                                hoverinfo: "text",
                                mode: "markers",
                                type: "scatter"
                            }
                        ]}
                        layout={{
                            autosize: true,
                            margin: { t: 12, r: 16, b: 48, l: 50 },
                            xaxis: { title: { text: "IC - necesidad clinica" }, range: [0, 100] },
                            yaxis: { title: { text: "IS - desventaja social" }, range: [0, 100] }
                        }}
                        style={{ width: "100%", height: "430px" }}
                        config={{ responsive: true }}
                        onClick={(event) => {
                            const patientId = String(event.points?.[0]?.customdata ?? "");
                            if (patientId) onSelectPatient(patientId);
                        }}
                    />
                </div>

                <div className="card">
                    <h2 className="card-title">Rutas y corrector</h2>
                    <p className="card-subtitle">Peso de rutas recomendadas y efecto del delta de equidad.</p>
                    <SafePlot
                        data={[
                            {
                                labels: Object.keys(rutas),
                                values: Object.values(rutas),
                                type: "pie",
                                hole: 0.55,
                                domain: { x: [0, 0.48] }
                            },
                            {
                                x: Object.keys(deltas),
                                y: Object.values(deltas),
                                type: "bar",
                                name: "Delta",
                                xaxis: "x2",
                                yaxis: "y2",
                                marker: { color: "#0f766e" }
                            }
                        ]}
                        layout={{
                            autosize: true,
                            margin: { t: 12, r: 16, b: 46, l: 34 },
                            showlegend: false,
                            xaxis2: { domain: [0.58, 1], title: { text: "Delta" } },
                            yaxis2: { anchor: "x2", title: { text: "Pacientes" } },
                            annotations: [
                                { text: "Rutas", x: 0.21, y: 0.5, showarrow: false, font: { size: 14 } },
                                { text: "Delta", x: 0.79, y: 1.06, xref: "paper", yref: "paper", showarrow: false }
                            ]
                        }}
                        style={{ width: "100%", height: "430px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <h2 className="card-title">Ranking para revision humana</h2>
                    <p className="card-subtitle">Casos que conviene abrir primero. Click en una fila para ver la explicacion completa.</p>
                    <PatientTable patients={clinicalQueue} limit={12} onSelectPatient={onSelectPatient} variant="full" />
                </div>
            </div>

            <details className="details-panel">
                <summary>Ver analisis complementario</summary>
                <div className="grid-3 details-content">
                    <div className="card">
                        <h2 className="card-title">Territorios</h2>
                        <p className="card-subtitle">IET-P medio, vulnerabilidad y barreras por territorio.</p>
                        <SafePlot
                            data={[
                                { x: territorios.map((t) => t.territorio), y: territorios.map((t) => t.ietp), type: "bar", name: "IET-P", marker: { color: "#2563eb" } },
                                { x: territorios.map((t) => t.territorio), y: territorios.map((t) => t.vulnerabilidad), type: "bar", name: "Vulnerabilidad", marker: { color: "#dc2626" } },
                                { x: territorios.map((t) => t.territorio), y: territorios.map((t) => t.barreras), type: "scatter", mode: "lines+markers", name: "Barreras", yaxis: "y2", marker: { color: "#ca8a04" } }
                            ]}
                            layout={{ barmode: "group", autosize: true, margin: { t: 10, r: 38, b: 86, l: 42 }, yaxis: { title: { text: "Indice medio" }, range: [0, 100] }, yaxis2: { title: { text: "Barreras" }, overlaying: "y", side: "right" }, legend: { orientation: "h", y: 1.12 } }}
                            style={{ width: "100%", height: "340px" }}
                            config={{ displayModeBar: false, responsive: true }}
                        />
                    </div>

                    <div className="card">
                        <h2 className="card-title">Barreras de acceso</h2>
                        <p className="card-subtitle">Frecuencia de barreras detectadas en la cohorte filtrada.</p>
                        <SafePlot
                            data={[{ x: barrierCounts.map((b) => b.value), y: barrierCounts.map((b) => b.label), type: "bar", orientation: "h", marker: { color: ["#2563eb", "#7c3aed", "#db2777", "#0f766e", "#ca8a04"] } }]}
                            layout={{ autosize: true, margin: { t: 10, r: 18, b: 36, l: 140 }, xaxis: { title: { text: "Pacientes" } } }}
                            style={{ width: "100%", height: "340px" }}
                            config={{ displayModeBar: false, responsive: true }}
                        />
                    </div>

                    <div className="card">
                        <h2 className="card-title">Alertas operativas</h2>
                        <p className="card-subtitle">Cohortes para comite o gestion.</p>
                        <SafePlot
                            data={[{ x: cohortAlerts.map((c) => c.value), y: cohortAlerts.map((c) => c.label), type: "bar", orientation: "h", marker: { color: "#334155" } }]}
                            layout={{ autosize: true, margin: { t: 10, r: 18, b: 36, l: 168 }, xaxis: { title: { text: "Pacientes" } } }}
                            style={{ width: "100%", height: "340px" }}
                            config={{ displayModeBar: false, responsive: true }}
                        />
                    </div>
                </div>

                <div className="card">
                    <h2 className="card-title">Clusters de perfiles</h2>
                    <p className="card-subtitle">PCA descriptivo. Click en un punto para abrir la ficha del paciente.</p>
                    <SafePlot
                        data={clusterTraces}
                        layout={{ autosize: true, margin: { t: 10, r: 18, b: 46, l: 46 }, xaxis: { title: { text: "PCA 1" } }, yaxis: { title: { text: "PCA 2" } }, legend: { orientation: "h", y: -0.2 } }}
                        style={{ width: "100%", height: "380px" }}
                        config={{ responsive: true }}
                        onClick={(event) => {
                            const patientId = String(event.points?.[0]?.customdata ?? "");
                            if (patientId) onSelectPatient(patientId);
                        }}
                    />
                </div>
            </details>
        </section>
    );
}
