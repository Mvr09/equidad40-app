export function fmtNumber(value: number, digits = 1): string {
    if (!Number.isFinite(value)) return "-";
    return value.toFixed(digits);
}

export function fmtPercent(value: number, digits = 1): string {
    if (!Number.isFinite(value)) return "-";
    return `${value.toFixed(digits)}%`;
}

export function humanize(value: string): string {
    return String(value ?? "")
        .replace(/_/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function csvEscape(value: unknown): string {
    const text = String(value ?? "");
    return `"${text.replace(/"/g, '""')}"`;
}
