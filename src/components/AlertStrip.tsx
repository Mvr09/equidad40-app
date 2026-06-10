import type { Patient } from "../types";

type Props = {
    patients: Patient[];
    onSelectView: (view: "equity" | "overview" | "data") => void;
};

export function AlertStrip({ patients, onSelectView }: Props) {
    const topRevision = patients.filter((p) => p.cohorte_top_revision).length;
    const cambiosRuta = patients.filter((p) => p.cohorte_cambio_por_equidad).length;
    const barreras = patients.filter((p) => p.n_barreras_acceso >= 2).length;
    const icAltoSinRuta = patients.filter((p) => p.cohorte_ic_alto_sin_ruta_prioritaria).length;

    const alerts = [
        {
            label: "Revision prioritaria",
            value: topRevision,
            detail: "casos para cola humana",
            tone: "red",
            target: "overview" as const
        },
        {
            label: "Cambio por equidad",
            value: cambiosRuta,
            detail: "rutas modificadas por corrector",
            tone: "yellow",
            target: "equity" as const
        },
        {
            label: "Barreras acumuladas",
            value: barreras,
            detail: "transporte, cuidador, idioma o distancia",
            tone: "blue",
            target: "data" as const
        },
        {
            label: "IC alto sin ruta prioritaria",
            value: icAltoSinRuta,
            detail: "posible discordancia operativa",
            tone: "slate",
            target: "overview" as const
        }
    ];

    return (
        <div className="alerts-strip" aria-label="Alertas operativas">
            {alerts.map((alert) => (
                <button
                    className={`alert-card alert-${alert.tone}`}
                    key={alert.label}
                    type="button"
                    onClick={() => onSelectView(alert.target)}
                >
                    <span className="alert-value">{alert.value}</span>
                    <span>
                        <strong>{alert.label}</strong>
                        <span>{alert.detail}</span>
                    </span>
                </button>
            ))}
        </div>
    );
}

