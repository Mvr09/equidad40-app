import { MetricCard } from "../components/MetricCard";
import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber, fmtPercent, humanize } from "../lib/format";
import type { KpiMetric, Patient } from "../types";

type Props = {
    patients: Patient[];
    kpis: KpiMetric[];
    totalPatients: number;
    onSelectPatient: (patientId: string) => void;
};

function mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((acc, value) => acc + value, 0) / values.length;
}

function counts(values: string[]): Record<string, number> {
    return values.reduce<Record<string, number>>((acc, value) => {
        acc[value] = (acc[value] ?? 0) + 1;
        return acc;
    }, {});
}

function getKpi(kpis: KpiMetric[], indicador: string): number | null {
    return kpis.find((kpi) => kpi.indicador === indicador)?.valor ?? null;
}

function pct(part: number, total: number): number {
    return total === 0 ? 0 : (part / total) * 100;
}

export function Overview({ patients, kpis, totalPatients, onSelectPatient }: Props) {
    const rutas = counts(patients.map((p) => humanize(p.ruta_recomendada)));
    const vulnerabilidad = counts(patients.map((p) => humanize(p.banda_vulnerabilidad)));
    const barreras = counts(patients.map((p) => `${p.n_barreras_acceso} barrera(s)`));
    const topRevision = patients.filter((p) => p.cohorte_top_revision).length;
    const conDelta = patients.filter((p) => p.delta_equidad > 0).length;
    const cambiosRuta = patients.filter((p) => p.cohorte_cambio_por_equidad).length;
    const subidaRanking = patients.filter((p) => p.cohorte_subida_ranking_equidad).length;
    const cargaSocial = patients.filter((p) => p.cohorte_carga_social_alta).length;
    const visiblePct = pct(patients.length, totalPatients);
    const kpiTotal = getKpi(kpis, "n_pacientes") ?? totalPatients;
    const kpiIetpMedio = getKpi(kpis, "ietp_medio");
    const kpiIetpMax = getKpi(kpis, "ietp_max");
    const kpiTopRevision = getKpi(kpis, "pct_top_revision");

    const ranking = [...patients].sort((a, b) => {
        if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva) {
            return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
        }

        return b.ietp - a.ietp;
    });

    const topTerritorios = Object.entries(counts(patients.map((p) => p.territorio)))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);

    return (
        <section className="stack">
            <div className="hero-card">
                <div>
                    <div className="eyebrow">Analisis descriptivo final + KPIs operativos</div>
                    <h2 className="hero-title">Priorizacion relativa, equidad y barreras en una vista accionable</h2>
                    <p className="hero-copy">
                        Mostrando {patients.length} de {totalPatients} pacientes ({fmtPercent(visiblePct)} del universo).
                        Los KPIs globales vienen de kpis_app.csv y los graficos usan equidad40_app_final_descriptivo.csv.
                    </p>
                </div>
                <div className="hero-meter" aria-label="Cobertura del filtro">
                    <span style={{ width: `${Math.max(4, visiblePct)}%` }} />
                </div>
            </div>

            <div className="grid-4">
                <MetricCard label="Pacientes visibles" value={patients.length} hint={`Universo KPI: ${fmtNumber(kpiTotal, 0)}`} />
                <MetricCard
                    label="IET-P medio"
                    value={fmtNumber(mean(patients.map((p) => p.ietp)))}
                    hint={kpiIetpMedio === null ? undefined : `Global: ${fmtNumber(kpiIetpMedio)}`}
                />
                <MetricCard
                    label="Top revision"
                    value={topRevision}
                    hint={kpiTopRevision === null ? `${fmtPercent(pct(topRevision, patients.length))} visible` : `KPI global: ${fmtPercent(kpiTopRevision)}`}
                />
                <MetricCard
                    label="Impacto equidad"
                    value={cambiosRuta}
                    hint={`${conDelta} con delta, ${subidaRanking} suben ranking`}
                />
            </div>

            <div className="grid-4 signal-grid">
                <div className="signal-card">
                    <span className="signal-label">IET-P maximo KPI</span>
                    <strong>{kpiIetpMax === null ? fmtNumber(Math.max(...patients.map((p) => p.ietp))) : fmtNumber(kpiIetpMax)}</strong>
                </div>
                <div className="signal-card warn">
                    <span className="signal-label">Carga social alta</span>
                    <strong>{cargaSocial}</strong>
                </div>
                <div className="signal-card good">
                    <span className="signal-label">Con cuidador</span>
                    <strong>{fmtPercent(pct(patients.filter((p) => p.cuidador_disponible === "SI").length, patients.length))}</strong>
                </div>
                <div className="signal-card danger">
                    <span className="signal-label">Sin transporte</span>
                    <strong>{fmtPercent(pct(patients.filter((p) => p.transporte_propio === "NO").length, patients.length))}</strong>
                </div>
            </div>

            <div className="grid-2">
                <div className="card">
                    <SafePlot
                        data={[{
                            x: patients.map((p) => p.ietp),
                            type: "histogram",
                            nbinsx: 22,
                            marker: { color: "#0f766e" }
                        }]}
                        layout={{
                            title: { text: "Distribucion descriptiva del IET-P" },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            bargap: 0.04,
                            autosize: true,
                            margin: { t: 50, r: 20, b: 50, l: 50 }
                        }}
                        style={{ width: "100%", height: "360px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>

                <div className="card">
                    <SafePlot
                        data={[{
                            x: Object.keys(rutas),
                            y: Object.values(rutas),
                            type: "bar",
                            marker: { color: ["#0f766e", "#d97706", "#2563eb", "#be123c", "#4f46e5"] }
                        }]}
                        layout={{
                            title: { text: "Rutas recomendadas" },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            autosize: true,
                            margin: { t: 50, r: 20, b: 100, l: 50 }
                        }}
                        style={{ width: "100%", height: "360px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="grid-3">
                <div className="card">
                    <SafePlot
                        data={[{
                            labels: Object.keys(vulnerabilidad),
                            values: Object.values(vulnerabilidad),
                            type: "pie",
                            hole: 0.58,
                            marker: { colors: ["#134e4a", "#0f766e", "#f59e0b", "#dc2626"] }
                        }]}
                        layout={{
                            title: { text: "Vulnerabilidad" },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            showlegend: true,
                            margin: { t: 50, r: 20, b: 20, l: 20 }
                        }}
                        style={{ width: "100%", height: "330px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>

                <div className="card">
                    <SafePlot
                        data={[{
                            x: Object.keys(barreras),
                            y: Object.values(barreras),
                            type: "bar",
                            marker: { color: "#be123c" }
                        }]}
                        layout={{
                            title: { text: "Barreras de acceso" },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            autosize: true,
                            margin: { t: 50, r: 20, b: 70, l: 40 }
                        }}
                        style={{ width: "100%", height: "330px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>

                <div className="card">
                    <SafePlot
                        data={[{
                            x: topTerritorios.map(([name]) => name),
                            y: topTerritorios.map(([, value]) => value),
                            type: "bar",
                            marker: { color: "#2563eb" }
                        }]}
                        layout={{
                            title: { text: "Territorios con mas casos visibles" },
                            paper_bgcolor: "rgba(0,0,0,0)",
                            plot_bgcolor: "rgba(0,0,0,0)",
                            autosize: true,
                            margin: { t: 50, r: 20, b: 90, l: 40 }
                        }}
                        style={{ width: "100%", height: "330px" }}
                        config={{ displayModeBar: false, responsive: true }}
                    />
                </div>
            </div>

            <div className="card">
                <h2 className="card-title">Cola descriptiva de revision</h2>
                <p className="card-subtitle">
                    Orden operativo para revision humana. No es una prediccion ni decision clinica automatica.
                </p>
                <PatientTable patients={ranking} limit={25} onSelectPatient={onSelectPatient} />
            </div>
        </section>
    );
}
