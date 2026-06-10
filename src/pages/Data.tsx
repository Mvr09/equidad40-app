import { PatientTable } from "../components/PatientTable";
import { csvEscape } from "../lib/format";
import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
};

export function DataPage({ patients, onSelectPatient }: Props) {
    const csv = [
        [
            "paciente_id",
            "territorio",
            "ruralidad",
            "vulnerabilidad_social",
            "n_barreras_acceso",
            "ic",
            "ibe",
            "is",
            "delta_equidad",
            "ietp",
            "ruta_recomendada",
            "cluster_perfil",
            "accion_descriptiva"
        ].join(","),
        ...patients.map((p) => [
            csvEscape(p.paciente_id),
            csvEscape(p.territorio),
            csvEscape(p.ruralidad),
            p.vulnerabilidad_social,
            p.n_barreras_acceso,
            p.ic,
            p.ibe,
            p.is,
            p.delta_equidad,
            p.ietp,
            csvEscape(p.ruta_recomendada),
            p.cluster_perfil,
            csvEscape(p.accion_descriptiva)
        ].join(","))
    ].join("\n");

    return (
        <section className="stack">
            <div className="card">
                <h2 className="card-title">Datos filtrados</h2>
                <p className="card-subtitle">
                    Vista tabular de pacientes sintéticos. Click en una fila para abrir la ficha.
                </p>

                <a
                    className="nav-button active"
                    href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
                    download="equidad40_filtrado.csv"
                    style={{ display: "inline-block", textDecoration: "none", marginBottom: 14 }}
                >
                    Descargar CSV filtrado
                </a>

                <PatientTable patients={patients} onSelectPatient={onSelectPatient} variant="full" />
            </div>
        </section>
    );
}
