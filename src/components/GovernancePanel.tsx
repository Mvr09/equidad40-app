import type { Patient } from "../types";

type Props = {
    patients: Patient[];
};

export function GovernancePanel({ patients }: Props) {
    const withCostSignal = patients.filter((p) => p.ie > 0).length;
    const highSocialLoad = patients.filter((p) => p.cohorte_carga_social_alta).length;
    const outliers = patients.filter((p) => p.outlier_perfil).length;
    const total = Math.max(patients.length, 1);

    return (
        <div className="governance-grid">
            <div className="governance-card governance-ok">
                <div className="governance-label">Decision final</div>
                <div className="governance-value">Humana</div>
                <p>El IET-P ordena revision y explica senales; no autoriza ni deniega terapias.</p>
            </div>
            <div className="governance-card governance-warn">
                <div className="governance-label">Coste</div>
                <div className="governance-value">{Math.round((withCostSignal / total) * 100)}%</div>
                <p>El subindice economico informa sostenibilidad, pero nunca excluye por si solo.</p>
            </div>
            <div className="governance-card governance-alert">
                <div className="governance-label">Carga social alta</div>
                <div className="governance-value">{highSocialLoad}</div>
                <p>Casos donde conviene revisar barreras antes de interpretar retrasos o adherencia.</p>
            </div>
            <div className="governance-card">
                <div className="governance-label">Perfiles atipicos</div>
                <div className="governance-value">{outliers}</div>
                <p>Pacientes con patron descriptivo poco frecuente para revision contextual.</p>
            </div>
        </div>
    );
}
