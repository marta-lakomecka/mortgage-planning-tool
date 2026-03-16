import { useState } from "react";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { DatePicker } from "./DatePicker";
import { Button } from "./ui/button";
import { addMonths, startOfMonth, endOfMonth } from "date-fns";

export type TimeRangeOption = 'all' | '1' | '5' | '10' | 'custom';

interface ChartFilterProps {
  totalYears: number;
  selectedRange: string;
  onRangeChange: (value: string) => void;
  customDateRange?: { from: Date | undefined; to: Date | undefined };
  onCustomDateRangeChange?: (range: { from: Date | undefined; to: Date | undefined }) => void;
  startDate?: Date;
}

export function ChartFilter({ 
  totalYears, 
  selectedRange, 
  onRangeChange,
  customDateRange,
  onCustomDateRangeChange,
  startDate = new Date()
}: ChartFilterProps) {
  const [localFromDate, setLocalFromDate] = useState<Date | undefined>(customDateRange?.from);
  const [localToDate, setLocalToDate] = useState<Date | undefined>(customDateRange?.to);

  const options: { value: TimeRangeOption; label: string; description: string }[] = [
    { value: '1', label: '1 rok', description: 'Pierwszy rok' },
    { value: '5', label: '5 lat', description: 'Krótkoterminowy' },
    { value: '10', label: '10 lat', description: 'Średnioterminowy' },
    { value: 'all', label: 'Cały okres', description: `${totalYears} lat` },
  ];

  const handleApplyCustomRange = () => {
    if (localFromDate && localToDate && onCustomDateRangeChange) {
      onCustomDateRangeChange({ from: startOfMonth(localFromDate), to: endOfMonth(localToDate) });
      onRangeChange('custom');
    }
  };

  return (
    <div className="space-y-4">
      <Label className="text-sm font-medium text-[var(--color-text-secondary)]">
        Zakres wykresu
      </Label>
      
      {/* Quick select buttons */}
      <div className="grid grid-cols-4 gap-2">
        {options.map((option) => (
          <div
            key={option.value}
            onClick={() => onRangeChange(option.value)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onRangeChange(option.value);
              }
            }}
            className={`
              px-4 py-2.5 rounded-lg border-2 transition-all text-left cursor-pointer
              ${
                selectedRange === option.value
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-[var(--color-border)] bg-white hover:border-blue-300 hover:bg-blue-50/50'
              }
            `}
          >
            <div className="space-y-0.5">
              <span
                className={`block text-sm font-medium ${
                  selectedRange === option.value
                    ? 'text-blue-900'
                    : 'text-[var(--color-text-primary)]'
                }`}
              >
                {option.label}
              </span>
              <span
                className={`block text-xs ${
                  selectedRange === option.value
                    ? 'text-blue-700'
                    : 'text-[var(--color-text-tertiary)]'
                }`}
              >
                {option.description}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Custom date range */}
      <div className={`
        p-4 rounded-lg border-2 transition-all
        ${
          selectedRange === 'custom'
            ? 'border-blue-600 bg-blue-50'
            : 'border-[var(--color-border)] bg-white'
        }
      `}>
        <div className="space-y-3">
          <Label className="text-sm font-medium text-[var(--color-text-primary)]">
            Własny zakres dat
          </Label>
          <div className="grid grid-cols-2 gap-4">
            <DatePicker
              date={localFromDate}
              onDateChange={setLocalFromDate}
              label="Od"
              placeholder="MM/RRRR"
              mode="month"
            />
            <DatePicker
              date={localToDate}
              onDateChange={setLocalToDate}
              label="Do"
              placeholder="MM/RRRR"
              mode="month"
            />
          </div>
          <Button
            onClick={handleApplyCustomRange}
            disabled={!localFromDate || !localToDate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            Zastosuj zakres
          </Button>
        </div>
      </div>
    </div>
  );
}