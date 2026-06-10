import { SafePlot } from "./SafePlot";
import { fmtNumber } from "../lib/format";
import type { Patient } from "../types";

const RADAR_FIELDS = [
    { key: "ic", label: "IC" },
    { key: "ibe", label: "IBE" },
    { key: "ie", label: "IE" },
    { key: "is", label: "IS" },
    { key: "vulnerabilidad_social", label: "Vulnerabilidad" },
    { key: "ietp", label: "IET-P" }
] as const;

type RadarField = typeof RADAR_FIELDS[number]["key"];

type Props = {
    patient: Patient;
    comparisonPatients: Patient[];
    title?: string;
    height?: number;
    compact?: boolean;
};

function median(values: number[]): number {
    const clean = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (clean.length === 0) return 0;
    const middle = Math.floor(clean.length / 2);
    return clean.length % 2 === 0 ? (clean[middle - 1] + clean[middle]) / 2 : clean[middle];
}

function valuesFor(patient: Patient): number[] {
    return RADAR_FIELDS.map((field) => Number(patient[field.key as RadarField] ?? 0));
}

function medoidValues(patients: Patient[]): number[] {
    return RADAR_FIELDS.map((field) => median(patients.map((patient) => Number(patient[field.key as RadarField] ?? 0))));
}

export function PatientRadar({ patient, comparisonPatients, title, height = 360, compact = false }: Props) {
    const labels = RADAR_FIELDS.map((field) => field.label);
    const patientValues = valuesFor(patient);
    const comparisonValues = medoidValues(comparisonPatients.length ? comparisonPatients : [patient]);

    return (
        <SafePlot
            data={[
                {
                    type: "scatterpolar",
                    r: [...comparisonValues, comparisonValues[0]],
                    theta: [...labels, labels[0]],
                    fill: "toself",
                    name: "Medoide del grupo",
                    line: { color: "#0f766e", width: 2 },
                    fillcolor: "rgba(15, 118, 110, 0.18)"
                },
                {
                    type: "scatterpolar",
                    r: [...patientValues, patientValues[0]],
                    theta: [...labels, labels[0]],
                    fill: "toself",
                    name: `Paciente ${patient.paciente_id}`,
                    line: { color: "#2563eb", width: 2 },
                    fillcolor: "rgba(37, 99, 235, 0.20)"
                }
            ]}
            layout={{
                title: compact ? undefined : { text: title ?? "Paciente vs medoide descriptivo" },
                autosize: true,
                margin: compact ? { t: 10, r: 16, b: 24, l: 16 } : { t: 46, r: 30, b: 36, l: 30 },
                showlegend: !compact,
                polar: {
                    radialaxis: {
                        visible: true,
                        range: [0, 100],
                        tickfont: { size: compact ? 9 : 11 }
                    },
                    angularaxis: { tickfont: { size: compact ? 9 : 11 } }
                },
                annotations: compact ? [] : [
                    {
                        text: `Mediana grupo: ${fmtNumber(median(comparisonValues), 1)}`,
                        x: 0,
                        y: -0.12,
                        xref: "paper",
                        yref: "paper",
                        showarrow: false,
                        font: { size: 11, color: "#64748b" }
                    }
                ]
            }}
            style={{ width: "100%", height: `${height}px` }}
            config={{ displayModeBar: false, responsive: true }}
        />
    );
}

