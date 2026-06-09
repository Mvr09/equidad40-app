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
    const height = style?.height ?? "380px";

    return (
        <div className="chart-frame" style={{ height }}>
            <Plot
                data={data as any}
                layout={layout as any}
                config={config as any}
                style={{ ...style, width: "100%", height: "100%" }}
                useResizeHandler
                onClick={onClick}
            />
        </div>
    );
}
