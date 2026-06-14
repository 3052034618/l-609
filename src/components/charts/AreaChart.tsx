import {
  AreaChart as RechartsAreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

interface AreaChartProps {
  data: ChartDataPoint[];
  title?: string;
  xAxisKey?: string;
  areas: {
    key: string;
    name: string;
    color?: string;
    strokeWidth?: number;
    stacked?: boolean;
  }[];
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  gradient?: boolean;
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

export function AreaChart({
  data,
  title,
  xAxisKey = "name",
  areas,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  gradient = true,
  className,
  cardClassName,
}: AreaChartProps) {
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
            <RechartsAreaChart
              data={data}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <defs>
                {areas.map((area, index) => (
                  <linearGradient
                    key={area.key}
                    id={`areaGradient-${area.key}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={area.color || defaultColors[index % defaultColors.length]}
                      stopOpacity={gradient ? 0.4 : 0.1}
                    />
                    <stop
                      offset="95%"
                      stopColor={area.color || defaultColors[index % defaultColors.length]}
                      stopOpacity={0}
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
                dataKey={xAxisKey}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) =>
                  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value
                }
              />
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && (
                <Legend
                  iconType="rect"
                  wrapperStyle={{ paddingTop: "20px" }}
                />
              )}
              {areas.map((area, index) => (
                <Area
                  key={area.key}
                  type="monotone"
                  dataKey={area.key}
                  name={area.name}
                  stroke={area.color || defaultColors[index % defaultColors.length]}
                  strokeWidth={area.strokeWidth || 2}
                  fill={`url(#areaGradient-${area.key})`}
                  stackId={area.stacked ? "stack" : undefined}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                />
              ))}
            </RechartsAreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
