import React from "react";

interface MetricCardProps {
  label: string;
  value: string | number;
  subValue?: string;
  badgeColor?: "red" | "orange" | "yellow" | "sky" | "gray" | "emerald";
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subValue,
  badgeColor = "gray"
}) => {
  const getBadgeStyle = () => {
    switch (badgeColor) {
      case "red":
        return "text-red-400 bg-red-500/10 border-red-500/30";
      case "orange":
        return "text-orange-400 bg-orange-500/10 border-orange-500/30";
      case "yellow":
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
      case "sky":
        return "text-sky-400 bg-sky-500/10 border-sky-500/30";
      case "emerald":
        return "text-emerald-400 bg-emerald-500/10 border-emerald-500/30";
      case "gray":
      default:
        return "text-muted-foreground bg-muted border-border";
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm flex flex-col justify-between">
      <span className="text-xs font-medium text-muted-foreground mb-2">
        {label}
      </span>
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold tracking-tight text-foreground">
          {value}
        </span>
        {subValue && (
          <span
            className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${getBadgeStyle()}`}
          >
            {subValue}
          </span>
        )}
      </div>
    </div>
  );
};
