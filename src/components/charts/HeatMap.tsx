import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface HeatMapDataPoint {
  x: string | number;
  y: string | number;
  value: number;
  [key: string]: string | number;
}

interface HeatMapProps {
  data: HeatMapDataPoint[];
  title?: string;
  xLabels?: string[];
  yLabels?: string[];
  height?: number;
  minValue?: number;
  maxValue?: number;
  showLegend?: boolean;
  showValues?: boolean;
  className?: string;
  cardClassName?: string;
  colorScheme?: "gold" | "primary" | "success" | "danger";
}

const colorSchemes = {
  gold: [
    "bg-gold-50",
    "bg-gold-100",
    "bg-gold-200",
    "bg-gold-300",
    "bg-gold-400",
    "bg-gold-500",
    "bg-gold-600",
  ],
  primary: [
    "bg-primary-50",
    "bg-primary-100",
    "bg-primary-200",
    "bg-primary-300",
    "bg-primary-400",
    "bg-primary-500",
    "bg-primary-600",
  ],
  success: [
    "bg-emerald-50",
    "bg-emerald-100",
    "bg-emerald-200",
    "bg-emerald-300",
    "bg-emerald-400",
    "bg-emerald-500",
    "bg-emerald-600",
  ],
  danger: [
    "bg-red-50",
    "bg-red-100",
    "bg-red-200",
    "bg-red-300",
    "bg-red-400",
    "bg-red-500",
    "bg-red-600",
  ],
};

const textColorSchemes = {
  gold: ["text-gold-900", "text-gold-900", "text-gold-900", "text-gold-900", "text-white", "text-white", "text-white"],
  primary: ["text-primary-900", "text-primary-900", "text-primary-900", "text-white", "text-white", "text-white", "text-white"],
  success: ["text-emerald-900", "text-emerald-900", "text-emerald-900", "text-white", "text-white", "text-white", "text-white"],
  danger: ["text-red-900", "text-red-900", "text-red-900", "text-white", "text-white", "text-white", "text-white"],
};

export function HeatMap({
  data,
  title,
  xLabels,
  yLabels,
  height = 300,
  minValue,
  maxValue,
  showLegend = true,
  showValues = true,
  className,
  cardClassName,
  colorScheme = "gold",
}: HeatMapProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatMapDataPoint | null>(null);

  const min = minValue ?? Math.min(...data.map((d) => d.value));
  const max = maxValue ?? Math.max(...data.map((d) => d.value));
  const range = max - min || 1;

  const getColorIndex = (value: number) => {
    const normalized = (value - min) / range;
    return Math.min(Math.floor(normalized * 7), 6);
  };

  const colors = colorSchemes[colorScheme];
  const textColors = textColorSchemes[colorScheme];

  const xLabelsFinal = xLabels || [...new Set(data.map((d) => d.x))];
  const yLabelsFinal = yLabels || [...new Set(data.map((d) => d.y))];

  const getCellData = (x: string | number, y: string | number) => {
    return data.find((d) => d.x === x && d.y === y);
  };

  return (
    <Card className={cn("overflow-hidden", cardClassName)}>
      {title && (
        <CardHeader className="pb-2">
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent className={className}>
        <div className="overflow-x-auto">
          <div className="min-w-max">
            <div className="flex">
              <div className="w-16 flex-shrink-0" />
              <div className="flex flex-1">
                {xLabelsFinal.map((x, idx) => (
                  <div
                    key={idx}
                    className="flex-1 min-w-[60px] text-center text-xs font-medium text-primary-500 dark:text-primary-400 pb-2"
                  >
                    {String(x)}
                  </div>
                ))}
              </div>
            </div>

            {yLabelsFinal.map((y, yIdx) => (
              <div key={yIdx} className="flex items-center">
                <div className="w-16 flex-shrink-0 text-xs font-medium text-primary-500 dark:text-primary-400 pr-2 text-right">
                  {String(y)}
                </div>
                <div className="flex flex-1 gap-1">
                  {xLabelsFinal.map((x, xIdx) => {
                    const cellData = getCellData(x, y);
                    const colorIndex = cellData
                      ? getColorIndex(cellData.value)
                      : 0;
                    const isHovered =
                      hoveredCell?.x === x && hoveredCell?.y === y;

                    return (
                      <div
                        key={xIdx}
                        className={cn(
                          "flex-1 min-w-[60px] aspect-square rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer",
                          cellData ? colors[colorIndex] : "bg-primary-100 dark:bg-primary-800",
                          isHovered && "ring-2 ring-gold-400 ring-offset-2 dark:ring-offset-primary-900 scale-105 z-10"
                        )}
                        onMouseEnter={() => cellData && setHoveredCell(cellData)}
                        onMouseLeave={() => setHoveredCell(null)}
                      >
                        {showValues && cellData && (
                          <span
                            className={cn(
                              "text-xs font-semibold",
                              textColors[colorIndex]
                            )}
                          >
                            {cellData.value}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {showLegend && (
              <div className="flex items-center justify-end gap-2 mt-4">
                <span className="text-xs text-primary-500 dark:text-primary-400">
                  {min}
                </span>
                <div className="flex gap-0.5">
                  {colors.map((color, idx) => (
                    <div
                      key={idx}
                      className={cn("w-6 h-4 rounded", color)}
                    />
                  ))}
                </div>
                <span className="text-xs text-primary-500 dark:text-primary-400">
                  {max}
                </span>
              </div>
            )}

            {hoveredCell && (
              <div className="mt-4 p-3 bg-primary-50 dark:bg-primary-800/50 rounded-xl">
                <p className="text-sm text-primary-600 dark:text-primary-300">
                  <span className="font-medium">{String(hoveredCell.y)}</span> -{" "}
                  <span className="font-medium">{String(hoveredCell.x)}</span>:{" "}
                  <span className="font-bold text-gold-600 dark:text-gold-400">
                    {hoveredCell.value}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface RoomHeatMapProps extends Omit<HeatMapProps, "data" | "xLabels" | "yLabels"> {
  roomData: {
    floor: number;
    rooms: {
      roomNumber: string;
      status: "available" | "occupied" | "maintenance" | "reserved" | "cleaning";
      revenue?: number;
    }[];
  }[];
  showRevenue?: boolean;
}

export function RoomHeatMap({
  roomData,
  showRevenue = false,
  title = "客房热力图",
  ...props
}: RoomHeatMapProps) {
  const statusColors: Record<string, string> = {
    available: "bg-success",
    occupied: "bg-danger",
    maintenance: "bg-warning",
    reserved: "bg-accent-500",
    cleaning: "bg-gold-500",
  };

  const statusLabels: Record<string, string> = {
    available: "空闲",
    occupied: "已入住",
    maintenance: "维护中",
    reserved: "已预订",
    cleaning: "清洁中",
  };

  const maxRooms = Math.max(...roomData.map((f) => f.rooms.length));

  return (
    <Card className={cn("overflow-hidden", props.cardClassName)}>
      <CardHeader className="pb-2">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className={props.className}>
        <div className="space-y-2">
          {roomData.map((floor, floorIdx) => (
            <div key={floorIdx} className="flex items-center gap-3">
              <div className="w-16 flex-shrink-0 text-sm font-semibold text-primary-700 dark:text-primary-300 text-right">
                {floor.floor}层
              </div>
              <div className="flex-1 grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-1.5">
                {floor.rooms.map((room, roomIdx) => (
                  <div
                    key={roomIdx}
                    className={cn(
                      "aspect-square rounded-lg flex items-center justify-center text-xs font-bold text-white transition-all duration-200 hover:scale-110 hover:z-10 cursor-pointer shadow-md",
                      statusColors[room.status]
                    )}
                    title={`${room.roomNumber} - ${statusLabels[room.status]}${showRevenue && room.revenue ? ` - ¥${room.revenue}` : ""}`}
                  >
                    {room.roomNumber.slice(-2)}
                  </div>
                ))}
                {Array.from({ length: maxRooms - floor.rooms.length }).map(
                  (_, idx) => (
                    <div
                      key={`empty-${idx}`}
                      className="aspect-square rounded-lg bg-primary-100 dark:bg-primary-800 opacity-30"
                    />
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-6 pt-4 border-t border-primary-200 dark:border-primary-700">
          {Object.entries(statusLabels).map(([status, label]) => (
            <div key={status} className="flex items-center gap-2">
              <div
                className={cn(
                  "w-4 h-4 rounded",
                  statusColors[status]
                )}
              />
              <span className="text-xs text-primary-600 dark:text-primary-400">
                {label}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
