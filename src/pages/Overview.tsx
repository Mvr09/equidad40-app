import { MetricCard } from "../components/MetricCard";
import { PatientTable } from "../components/PatientTable";
import { SafePlot } from "../components/SafePlot";
import { fmtNumber } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

function mean(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((acc, v) => acc + v, 0) / values.length;
}

function counts(values: string[]): Record<string, number> {
    return values.reduce<Record<string, number>>((acc, v) => {
        acc[v] = (acc[v] ?? 0) + 1;
        return acc;
    }, {});
}

const CLINIC_GREEN = "#16352f";
const CLINIC_GREEN_SOFT = "#d8e7de";
const CLINIC_SOFT = "#5e6b68";

function InfoBox({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[rgba(216,231,222,0.25)] p-5 mb-6">
            <p className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[color:var(--color-clinic-green)]">{title}</p>
            <div className="mt-2 text-sm leading-7 text-[color:var(--color-clinic-soft)]">{children}</div>
        </div>
    );
}

export function Overview({ patients, onSelectPatient }: Props) {
    const rutas = counts(patients.map((p) => p.ruta_recomendada));
    const ruralidad = counts(patients.map((p) => p.ruralidad));
    const topRevision = patients.filter((p) => p.cohorte_top_revision).length;
    const conDelta = patients.filter((p) => p.delta_equidad > 0).length;
    const cambiosRuta = patients.filter((p) => p.cohorte_cambio_por_equidad).length;
    const avgIetp = mean(patients.map((p) => p.ietp));

    // Distribución de edades
    const ageBuckets: Record<string, number> = {};
    for (const p of patients) {
        const bucket = `${Math.floor(p.edad / 10) * 10}-${Math.floor(p.edad / 10) * 10 + 9}`;
        ageBuckets[bucket] = (ageBuckets[bucket] ?? 0) + 1;
    }
    const ageSorted = Object.entries(ageBuckets).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));

    const ranking = [...patients].sort((a, b) => {
        if (a.prioridad_accion_descriptiva !== b.prioridad_accion_descriptiva)
            return a.prioridad_accion_descriptiva - b.prioridad_accion_descriptiva;
        return b.ietp - a.ietp;
    });

    const plotConfig = { displayModeBar: false as const, responsive: true };

    return (
        <section className="stack">
            <InfoBox title="¿Qué muestra este resumen?">
                Visión agregada de la cohorte. Las métricas resumen carga asistencial,
                distribución de rutas y perfiles de equidad. <strong>No son indicadores clínicos automáticos</strong> —
                sirven de apoyo a la revisión humana. El IET-P (Índice de Equidad y Trayectoria del Paciente)
                pondera complejidad clínica, social y territorial.
            </InfoBox>

            <div className="grid-4 animate-fade-slide">
                <MetricCard label="Total pacientes" value={patients.length} />
                <MetricCard label="IET-P medio" value={fmtNumber(avgIetp)} hint="Carga clínico-social" />
                <MetricCard label="Top revisión" value={topRevision} />
                <MetricCard label="Ajustados por equidad" value={cambiosRuta} hint={`${conDelta} con delta > 0`} />
            </div>

            {/* Fila 1: distribución IET-P + rutas */}
            <div className="grid-2">
                <div className="card animate-fade-slide stagger-1">
                    <h3 className="card-title text-lg">Distribución IET-P</h3>
                    <p className="card-subtitle">Concentración de carga clínico-social en la cohorte.</p>
                    <SafePlot
                        data={[{
                            x: patients.map((p) => p.ietp),
                            type: "histogram",
                            nbinsx: 20,
                            marker: { color: CLINIC_GREEN, opacity: 0.8 }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 20, b: 50, l: 50 },
                            xaxis: { title: { text: "IET-P" } },
                            yaxis: { title: { text: "Pacientes" } }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>

                <div className="card animate-fade-slide stagger-2">
                    <h3 className="card-title text-lg">Rutas recomendadas</h3>
                    <p className="card-subtitle">Distribución del plan de atención asignado.</p>
                    <SafePlot
                        data={[{
                            x: Object.keys(rutas),
                            y: Object.values(rutas),
                            type: "bar",
                            marker: { color: CLINIC_GREEN, opacity: 0.85 }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 20, b: 90, l: 50 },
                            xaxis: { tickangle: -30 }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>
            </div>

            {/* Fila 2: edades + ruralidad */}
            <div className="grid-2">
                <div className="card animate-fade-slide stagger-3">
                    <h3 className="card-title text-lg">Distribución por edad</h3>
                    <p className="card-subtitle">Grupos de edad de la cohorte activa.</p>
                    <SafePlot
                        data={[{
                            x: ageSorted.map(([k]) => k),
                            y: ageSorted.map(([, v]) => v),
                            type: "bar",
                            marker: { color: ageSorted.map(([, v]) => `rgba(22,53,47,${0.3 + 0.7 * v / Math.max(...ageSorted.map(([, vv]) => vv))})`) }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 20, b: 50, l: 50 },
                            xaxis: { title: { text: "Edad" } },
                            yaxis: { title: { text: "Pacientes" } }
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>

                <div className="card animate-fade-slide stagger-4">
                    <h3 className="card-title text-lg">Ruralidad</h3>
                    <p className="card-subtitle">Perfil territorial — accesibilidad y distancia al centro.</p>
                    <SafePlot
                        data={[{
                            labels: Object.keys(ruralidad),
                            values: Object.values(ruralidad),
                            type: "pie",
                            hole: 0.45,
                            marker: { colors: ["#16352f", "#2a5c4e", "#4a8c74", "#6db89a", "#9dd4b8"] },
                            textinfo: "label+percent",
                            textfont: { size: 11 }
                        }]}
                        layout={{
                            autosize: true,
                            margin: { t: 20, r: 20, b: 20, l: 20 },
                            showlegend: false
                        }}
                        style={{ width: "100%", height: "280px" }}
                        config={plotConfig}
                    />
                </div>
            </div>

            {/* Fila 3: IC vs IS scatter */}
            <div className="card animate-fade-slide stagger-5">
                <h3 className="card-title text-lg">Complejidad clínica vs social (IC · IS)</h3>
                <p className="card-subtitle">Cada punto es un paciente. Cuadrante superior-derecho = mayor necesidad asistencial y social simultánea.</p>
                <SafePlot
                    data={[{
                        x: patients.map((p) => p.ic),
                        y: patients.map((p) => p.is),
                        mode: "markers",
                        type: "scatter",
                        marker: {
                            color: patients.map((p) => p.ietp),
                            colorscale: [[0, CLINIC_GREEN_SOFT], [1, CLINIC_GREEN]],
                            size: 7,
                            opacity: 0.7,
                            showscale: true,
                            colorbar: { title: { text: "IET-P" }, thickness: 12 }
                        },
                        text: patients.map((p) => `IET-P ${fmtNumber(p.ietp)}<br>Cluster ${p.cluster_perfil}`),
                        hoverinfo: "text"
                    }]}
                    layout={{
                        autosize: true,
                        margin: { t: 20, r: 60, b: 50, l: 60 },
                        xaxis: { title: { text: "IC (Índice Clínico)" } },
                        yaxis: { title: { text: "IS (Índice Social)" } }
                    }}
                    style={{ width: "100%", height: "400px" }}
                    config={{ ...plotConfig, displayModeBar: true }}
                />
            </div>

            {/* Cola de revisión */}
            <div className="card">
                <h2 className="card-title">Cola descriptiva de revisión</h2>
                <p className="card-subtitle">
                    Orden operativo para revisión humana. No es una predicción ni decisión clínica automática.
                    La columna <em>Subida rank</em> muestra cuántas posiciones subió el paciente al aplicar el corrector de equidad.
                </p>
                <PatientTable patients={ranking} onSelectPatient={onSelectPatient} />
            </div>
        </section>
    );
}
