import { useState } from "react";
import {
  LineChart,
  Line,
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

interface BalanceChartWithFilterProps {
  schedule: PaymentBreakdown[];
  comparisonSchedule?: PaymentBreakdown[];
  comparisonLabel?: string;
  startDate?: Date;
}

export function BalanceChartWithFilter({ 
  schedule, 
  comparisonSchedule, 
  comparisonLabel,
  startDate = new Date()
}: BalanceChartWithFilterProps) {
  const totalYears = Math.ceil(schedule.length / 12);
  const [yearRange, setYearRange] = useState<string>("all");
  const [customDateRange, setCustomDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  // Filter data based on selected range
  const getFilteredSchedule = (data: PaymentBreakdown[]) => {
    if (yearRange === "custom" && customDateRange.from && customDateRange.to) {
      const fromMonth = differenceInMonths(customDateRange.from, startDate);
      const toMonth = differenceInMonths(customDateRange.to, startDate);
      return data.filter(item => item.month >= fromMonth + 1 && item.month <= toMonth + 1);
    }
    
    if (yearRange === "all") return data;
    const years = parseInt(yearRange);
    const maxMonth = years * 12;
    return data.slice(0, maxMonth);
  };

  const filteredSchedule = getFilteredSchedule(schedule);
  const filteredComparison = comparisonSchedule ? getFilteredSchedule(comparisonSchedule) : undefined;

  // Sample data points for better performance
  const sampleInterval = Math.max(1, Math.floor(filteredSchedule.length / 100));
  const chartData = filteredSchedule
    .filter((_, index) => index % sampleInterval === 0 || index === filteredSchedule.length - 1)
    .map((item) => {
      const dataPoint: any = {
        month: item.month,
        balance: item.remainingBalance,
      };
      
      if (filteredComparison && filteredComparison[item.month - 1]) {
        dataPoint.comparisonBalance = filteredComparison[item.month - 1].remainingBalance;
      }
      
      return dataPoint;
    });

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
          <LineChart data={chartData} margin={{ top: 10, right: 40, left: 60, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="month"
              label={{ value: "Miesiąc", position: "insideBottom", offset: -10, style: { fontSize: 14, fill: '#6b7280' } }}
              stroke="#6b7280"
              tick={{ fill: "#6b7280", fontSize: 12 }}
            />
            <YAxis
              tickFormatter={(value) => {
                // Shorten large numbers for better readability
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
            <Line
              type="monotone"
              dataKey="balance"
              stroke="#3b82f6"
              strokeWidth={2.5}
              name="Saldo kredytu"
              dot={false}
            />
            {filteredComparison && (
              <Line
                type="monotone"
                dataKey="comparisonBalance"
                stroke="#10b981"
                strokeWidth={2.5}
                strokeDasharray="5 5"
                name={comparisonLabel || "Porównanie"}
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}