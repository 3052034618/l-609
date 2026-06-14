import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

interface PieChartProps {
  data: ChartDataPoint[];
  title?: string;
  dataKey?: string;
  nameKey?: string;
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  paddingAngle?: number;
  showLabels?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  variant?: "pie" | "donut";
  colors?: string[];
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
  "#ec4899",
  "#06b6d4",
];

export function PieChart({
  data,
  title,
  dataKey = "value",
  nameKey = "name",
  height = 300,
  innerRadius,
  outerRadius,
  paddingAngle = 2,
  showLabels = true,
  showLegend = true,
  showTooltip = true,
  variant = "pie",
  colors = defaultColors,
  className,
  cardClassName,
}: PieChartProps) {
  const inner = variant === "donut" ? (innerRadius || 60) : 0;
  const outer = outerRadius || 100;

  const total = data.reduce((sum, item) => sum + (item[dataKey] as number), 0);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      const percentage = ((item[dataKey] / total) * 100).toFixed(1);
      return (
        <div className="bg-white dark:bg-primary-900 border border-primary-200 dark:border-primary-700 rounded-xl shadow-xl p-3">
          <p className="text-sm font-semibold text-primary-900 dark:text-white mb-2">
            {item[nameKey]}
          </p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-primary-600 dark:text-primary-400">数值:</span>
              <span className="font-semibold text-primary-900 dark:text-white">
                {(item[dataKey] as number).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-primary-600 dark:text-primary-400">占比:</span>
              <span className="font-semibold text-gold-600 dark:text-gold-400">
                {percentage}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderCustomizedLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: any) => {
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-xs font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const renderLegend = (props: any) => {
    const { payload } = props;
    return (
      <div className="flex flex-wrap justify-center gap-3 pt-4">
        {payload.map((entry: any, index: number) => (
          <div
            key={index}
            className="flex items-center gap-2 text-sm"
          >
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-primary-600 dark:text-primary-400">
              {entry.value}
            </span>
          </div>
        ))}
      </div>
    );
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
            <RechartsPieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={inner}
                outerRadius={outer}
                paddingAngle={paddingAngle}
                dataKey={dataKey}
                nameKey={nameKey}
                label={showLabels ? renderCustomizedLabel : undefined}
                animationDuration={1000}
              >
                {data.map((_, index) => (
                  <Cell
                    key={index}
                    fill={colors[index % colors.length]}
                    stroke="white"
                    strokeWidth={2}
                  />
                ))}
              </Pie>
              {showTooltip && <Tooltip content={<CustomTooltip />} />}
              {showLegend && <Legend content={renderLegend} />}
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
