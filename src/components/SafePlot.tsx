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
    return (
        <Plot
            data={data as any}
            layout={layout as any}
            config={config as any}
            style={style}
            onClick={onClick}
        />
    );
}