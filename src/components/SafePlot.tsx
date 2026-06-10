import Plot from "react-plotly.js";

type SafePlotProps = {
    data: unknown[];
    layout?: Record<string, unknown>;
    config?: Record<string, unknown>;
    style?: React.CSSProperties;
    onClick?: (event: any) => void;
};

export function SafePlot({
    data,
    layout,
    config,
    style,
    onClick
}: SafePlotProps) {
    const mergedLayout = {
        paper_bgcolor: "transparent",
        plot_bgcolor: "rgba(255,253,248,0.4)",
        font: { family: "'Segoe UI', 'Helvetica Neue', sans-serif", color: "#5e6b68" },
        ...layout,
    };

    return (
        <div className="animate-chart">
            <Plot
                data={data as any}
                layout={mergedLayout as any}
                config={config as any}
                style={style}
                onClick={onClick}
            />
        </div>
    );
}
