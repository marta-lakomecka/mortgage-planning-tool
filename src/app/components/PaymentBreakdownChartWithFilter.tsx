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
} from "recharts";
import { PaymentBreakdown } from "../utils/mortgage-calculations";
import { formatCurrency } from "../utils/mortgage-calculations";
import { ChartFilter } from "./ChartFilter";
import { differenceInMonths } from "date-fns";

interface PaymentBreakdownChartWithFilterProps {
  schedule: PaymentBreakdown[];
  startDate?: Date;
}

export function PaymentBreakdownChartWithFilter({ schedule, startDate = new Date() }: PaymentBreakdownChartWithFilterProps) {
  const totalYears = Math.ceil(schedule.length / 12);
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
      return schedule.filter(item => item.month >= fromMonth + 1 && item.month <= toMonth + 1);
    }
    
    if (yearRange === "all") return schedule;
    const years = parseInt(yearRange);
    const maxMonth = years * 12;
    return schedule.slice(0, maxMonth);
  };

  const filteredSchedule = getFilteredSchedule();

  // Sample data to avoid overcrowding
  const sampleInterval = Math.max(1, Math.floor(filteredSchedule.length / 50));
  const chartData = filteredSchedule
    .filter((_, index) => index % sampleInterval === 0 || index === filteredSchedule.length - 1)
    .map((item) => ({
      month: item.month,
      kapitał: item.principal,
      odsetki: item.interest,
    }));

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
          <AreaChart data={chartData} margin={{ top: 10, right: 40, left: 60, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="month"
              label={{ value: "Miesiąc", position: "insideBottom", offset: -10, style: { fontSize: 14, fill: '#6b7280' } }}
              stroke="#6b7280"
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(value) => {
                if (value >= 1000000) {
                  return `${(value / 1000000).toFixed(1)}M`;
                } else if (value >= 1000) {
                  return `${(value / 1000).toFixed(0)}k`;
                }
                return value.toString();
              }}
              stroke="#6b7280"
              tick={{ fill: "#6b7280", fontSize: 12 }}
              width={80}
              label={{ value: "PLN", angle: -90, position: "insideLeft", style: { fontSize: 14, fill: '#6b7280' } }}
            />
            <Tooltip
              formatter={(value: number) => formatCurrency(value)}
              labelFormatter={(label) => `Miesiąc ${label}`}
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "12px",
              }}
            />
            <Legend wrapperStyle={{ paddingTop: '10px' }} />
            <Area
              type="monotone"
              dataKey="kapitał"
              stackId="1"
              stroke="#059669"
              fill="#059669"
              fillOpacity={0.7}
              name="Kapitał"
            />
            <Area
              type="monotone"
              dataKey="odsetki"
              stackId="1"
              stroke="#dc2626"
              fill="#dc2626"
              fillOpacity={0.5}
              name="Odsetki"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}