import { Card } from "./ui/card";
import { LucideIcon } from "lucide-react";

interface InsightCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: "positive" | "negative" | "neutral";
}

export function InsightCard({ title, value, subtitle, icon: Icon, trend = "neutral" }: InsightCardProps) {
  const trendColors = {
    positive: "text-emerald-600",
    negative: "text-red-600",
    neutral: "text-[var(--color-text-primary)]",
  };

  return (
    <Card className="p-6 border border-[var(--color-border)] bg-white">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-[var(--color-text-tertiary)] mb-2">{title}</p>
          <p className={`text-3xl font-semibold ${trendColors[trend]} mb-1`}>{value}</p>
          {subtitle && (
            <p className="text-sm text-[var(--color-text-tertiary)]">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className="ml-4">
            <div className="w-10 h-10 rounded-lg bg-[var(--color-surface)] flex items-center justify-center">
              <Icon className="w-5 h-5 text-[var(--color-text-secondary)]" />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
