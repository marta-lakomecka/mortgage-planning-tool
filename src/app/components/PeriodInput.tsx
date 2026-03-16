import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type PeriodUnit = 'months' | 'years';

interface PeriodInputProps {
  label: string;
  value: number;
  unit: PeriodUnit;
  onValueChange: (value: number) => void;
  onUnitChange: (unit: PeriodUnit) => void;
  id?: string;
}

export function PeriodInput({
  label,
  value,
  unit,
  onValueChange,
  onUnitChange,
  id = "period",
}: PeriodInputProps) {
  return (
    <div>
      <Label htmlFor={id} className="text-sm text-[var(--color-text-secondary)]">
        {label}
      </Label>
      <div className="flex gap-2 mt-1.5">
        <div className="flex-1">
          <Input
            id={id}
            type="number"
            min="1"
            value={value}
            onChange={(e) => onValueChange(Number(e.target.value))}
          />
        </div>
        <div className="w-32">
          <Select value={unit} onValueChange={(value) => onUnitChange(value as PeriodUnit)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="months">Miesięcy</SelectItem>
              <SelectItem value="years">Lat</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}

export function convertToMonths(value: number, unit: PeriodUnit): number {
  return unit === 'years' ? value * 12 : value;
}

export function convertFromMonths(months: number, unit: PeriodUnit): number {
  return unit === 'years' ? Math.floor(months / 12) : months;
}
