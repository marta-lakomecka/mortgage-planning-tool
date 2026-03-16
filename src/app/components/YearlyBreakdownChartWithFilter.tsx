import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { YearlyBreakdown } from "../utils/mortgage-calculations";
import { formatCurrency } from "../utils/mortgage-calculations";
import { ChartFilter } from "./ChartFilter";
import { differenceInMonths } from "date-fns";

interface YearlyBreakdownChartWithFilterProps {
  yearlySchedule: YearlyBreakdown[];
  startDate?: Date;
}

export function YearlyBreakdownChartWithFilter({ yearlySchedule, startDate = new Date() }: YearlyBreakdownChartWithFilterProps) {
  const totalYears = yearlySchedule.length;
  const [yearRange, setYearRange] = useState<string>("all");
  const [customDateRange, setCustomDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  // Filter data based on selected range
  const getFilteredSchedule = () => {
    if (yearRange === "custom" && customDateRange.from && customDateRange.to) {
      const fromMonth = differenceInMonths(customDateRange.from, startDate);
      const toMonth = differenceInMonths(customDateRange.to, startDate);
      const fromYear = Math.floor(fromMonth / 12);
      const toYear = Math.floor(toMonth / 12);
      return yearlySchedule.filter(item => item.year >= fromYear + 1 && item.year <= toYear + 1);
    }
    
    if (yearRange === "all") return yearlySchedule;
    const years = parseInt(yearRange);
    return yearlySchedule.slice(0, years);
  };

  const filteredSchedule = getFilteredSchedule();

  const chartData = filteredSchedule.map((item) => {
    const total = item.principal + item.interest;
    return {
      year: `Rok ${item.year}`,
      capitalPercent: (item.principal / total) * 100,
       odsetkiPercent: (item.interest / total) * 100,
      capitalValue: item.principal,
      odesetkiValue: item.interest,
    };
  });

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-[var(--color-border)] rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{label}</p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#059669]"></span>
                <span className="text-sm">Kapitał:</span>
              </span>
              <span className="text-sm font-medium">{payload[0].value.toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[var(--color-text-tertiary)]">
                {formatCurrency(payload[0].payload.capitalValue)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#dc2626]"></span>
                <span className="text-sm">Odsetki:</span>
              </span>
              <span className="text-sm font-medium">{payload[1].value.toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[var(--color-text-tertiary)]">
                {formatCurrency(payload[1].payload.odesetkiValue)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <ChartFilter
        totalYears={totalYears}
        selectedRange={yearRange}
        onRangeChange={setYearRange}
        customDateRange={customDateRange}
        onCustomDateRangeChange={setCustomDateRange}
        startDate={startDate}
      />
      
      <div className="w-full h-[450px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 40, left: 50, bottom: 80 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="year"
              stroke="#6b7280"
              tick={{ fill: "#6b7280", fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={100}
              interval={0}
            />
            <YAxis
              stroke="#6b7280"
              tick={{ fill: "#6b7280", fontSize: 12 }}
              label={{ value: "Procent (%)", angle: -90, position: "insideLeft", style: { fontSize: 14, fill: '#6b7280' } }}
              domain={[0, 100]}
              width={70}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ paddingTop: '10px' }} />
            <Bar dataKey="capitalPercent" stackId="a" fill="#059669" name="Kapitał (%)" />
            <Bar dataKey="odsetkiPercent" stackId="a" fill="#dc2626" name="Odsetki (%)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}