type Props = {
    label: string;
    value: string | number;
    hint?: string;
};

export function MetricCard({ label, value, hint }: Props) {
    return (
        <div className="rounded-[22px] border border-[color:var(--color-clinic-border)] bg-[color:var(--color-clinic-panel)] p-5 shadow-[var(--shadow-clinic)]">
            <div className="text-sm text-[color:var(--color-clinic-soft)]">{label}</div>
            <div className="mt-2 text-3xl font-semibold tracking-[-0.04em]">{value}</div>
            {hint ? <div className="mt-2 text-sm text-[color:var(--color-clinic-soft)]">{hint}</div> : null}
        </div>
    );
}
