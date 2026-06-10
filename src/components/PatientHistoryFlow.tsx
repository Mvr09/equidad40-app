import { SafePlot } from "./SafePlot";
import { humanize } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patient: Patient;
};

export function PatientHistoryFlow({ patient }: Props) {
    const labels = [
        "Atencion primaria",
        patient.centro || "Centro origen",
        humanize(patient.ruta_base_sin_delta),
        humanize(patient.ruta_recomendada),
        humanize(patient.accion_descriptiva)
    ];

    const needWeight = Math.max(1, Math.round(patient.ic / 12));
    const equityWeight = Math.max(1, Math.round((patient.is + patient.delta_equidad) / 18));

    return (
        <SafePlot
            data={[
                {
                    type: "sankey",
                    orientation: "h",
                    node: {
                        pad: 18,
                        thickness: 16,
                        line: { color: "#dbe3ef", width: 1 },
                        label: labels,
                        color: ["#dbeafe", "#ccfbf1", "#fef3c7", "#dcfce7", "#ede9fe"]
                    },
                    link: {
                        source: [0, 1, 2, 1],
                        target: [1, 2, 3, 4],
                        value: [needWeight, needWeight, Math.max(1, needWeight - 1), equityWeight],
                        color: ["rgba(37,99,235,0.28)", "rgba(15,118,110,0.30)", "rgba(22,163,74,0.30)", "rgba(217,119,6,0.22)"]
                    }
                }
            ]}
            layout={{
                title: { text: "Historial descriptivo del paciente" },
                autosize: true,
                margin: { t: 50, r: 18, b: 24, l: 18 },
                font: { size: 12 }
            }}
            style={{ width: "100%", height: "360px" }}
            config={{ displayModeBar: false, responsive: true }}
        />
    );
}
