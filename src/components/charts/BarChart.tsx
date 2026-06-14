import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

interface BarChartProps {
  data: ChartDataPoint[];
  title?: string;
  xAxisKey?: string;
  bars: {
    key: string;
    name: string;
    color?: string;
    radius?: number;
  }[];
  height?: number;
  layout?: "vertical" | "horizontal";
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  stacked?: boolean;
  className?: string;
  cardClassName?: string;
}

const defaultColors = [
  "#d4af37",
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
];

export function BarChart({
  data,
  title,
  xAxisKey = "name",
  bars,
  height = 300,
  layout = "horizontal",
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  stacked = false,
  className,
  cardClassName,
}: BarChartProps) {
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-700 rounded-xl shadow-xl p-3">
          <p className="text-sm font-semibold text-primary-900 dark:text-white mb-2">
            {label}
          </p>
          {payload.map((entry: any, index: number) => (
            <div
              key={index}
              className="flex items-center gap-2 text-sm"
            >
              <div
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-primary-600 dark:text-primary-400">
                {entry.name}:
              </span>
              <span className="font-semibold text-primary-900 dark:text-white">
                {entry.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className={cn("overflow-hidden", cardClassName)}>
      {title && (
        <CardHeader className="pb-2">
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={className}>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart
              data={data}
              layout={layout}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                {bars.map((bar, index) => (
                  <linearGradient
                    key={bar.key}
                    id={`barGradient-${bar.key}`}
                    x1="0"
                    y1="0"
                    x2={layout === "horizontal" ? "0" : "1"}
                    y2={layout === "horizontal" ? "1" : "0"}
                  >
                    <stop
                      offset="0%"
                      stopColor={bar.color || defaultColors[index % defaultColors.length]}
                      stopOpacity={1}
                    />
                    <stop
                      offset="100%"
                      stopColor={bar.color || defaultColors[index % defaultColors.length]}
                      stopOpacity={0.6}
                    />
                  </linearGradient>
                ))}
              </defs>
              {showGrid && (
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  strokeOpacity={0.5}
                />
              )}
              <XAxis
                dataKey={layout === "horizontal" ? xAxisKey : undefined}
                type={layout === "horizontal" ? "category" : "number"}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey={layout === "vertical" ? xAxisKey : undefined}
                type={layout === "vertical" ? "category" : "number"}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value
                }
                width={layout === "vertical" ? 80 : undefined}
              />
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && (
                <Legend
                  iconType="rect"
                  wrapperStyle={{ paddingTop: "20px" }}
                />
              )}
              {bars.map((bar, index) => (
                <Bar
                  key={bar.key}
                  dataKey={bar.key}
                  name={bar.name}
                  fill={`url(#barGradient-${bar.key})`}
                  radius={bar.radius || [4, 4, 0, 0]}
                  stackId={stacked ? "stack" : undefined}
                >
                  {data.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={`url(#barGradient-${bar.key})`}
                    />
                  ))}
                </Bar>
              ))}
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
