type Props = {
    label: string;
    value: string | number;
    hint?: string;
    tone?: "blue" | "green" | "yellow" | "red" | "slate";
};

export function MetricCard({ label, value, hint, tone = "blue" }: Props) {
    return (
        <div className={`card metric-card metric-${tone}`}>
            <div className="metric-label">{label}</div>
            <div className="metric-value">{value}</div>
            {hint ? <div className="metric-hint">{hint}</div> : null}
        </div>
    );
}
