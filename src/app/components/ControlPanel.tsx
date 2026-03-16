import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { PeriodInput, convertToMonths, convertFromMonths } from "./PeriodInput";
import { RateType } from "../utils/mortgage-calculations";

type PeriodUnit = 'months' | 'years';

interface ControlPanelProps {
  loanAmount: number;
  rateType: RateType;
  interestRate?: number;
  baseRate?: number;
  bankMargin?: number;
  termMonths: number;
  termUnit: PeriodUnit;
  onLoanAmountChange: (value: number) => void;
  onRateTypeChange: (value: RateType) => void;
  onInterestRateChange?: (value: number) => void;
  onBaseRateChange?: (value: number) => void;
  onBankMarginChange?: (value: number) => void;
  onTermMonthsChange: (value: number) => void;
  onTermUnitChange: (value: PeriodUnit) => void;
  children?: React.ReactNode;
}

export function ControlPanel({
  loanAmount,
  rateType,
  interestRate = 7,
  baseRate = 5.85,
  bankMargin = 2.5,
  termMonths,
  termUnit,
  onLoanAmountChange,
  onRateTypeChange,
  onInterestRateChange,
  onBaseRateChange,
  onBankMarginChange,
  onTermMonthsChange,
  onTermUnitChange,
  children,
}: ControlPanelProps) {
  const termValue = convertFromMonths(termMonths, termUnit);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-4">
          Parametry kredytu
        </h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="loanAmount" className="text-sm text-[var(--color-text-secondary)]">
              Kwota kredytu
            </Label>
            <div className="relative mt-1.5">
              <Input
                id="loanAmount"
                type="number"
                value={loanAmount}
                onChange={(e) => onLoanAmountChange(Number(e.target.value))}
                className="pr-12"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                PLN
              </span>
            </div>
          </div>

          <div>
            <Label className="text-sm text-[var(--color-text-secondary)] mb-3 block">
              Typ oprocentowania
            </Label>
            <RadioGroup value={rateType} onValueChange={(value) => onRateTypeChange(value as RateType)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="fixed" id="fixed" />
                <Label htmlFor="fixed" className="font-normal cursor-pointer">Stałe</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="dynamic" id="dynamic" />
                <Label htmlFor="dynamic" className="font-normal cursor-pointer">Zmienne</Label>
              </div>
            </RadioGroup>
          </div>

          {rateType === 'fixed' && onInterestRateChange && (
            <div>
              <Label htmlFor="interestRate" className="text-sm text-[var(--color-text-secondary)]">
                Oprocentowanie
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="interestRate"
                  type="number"
                  step="0.01"
                  value={interestRate}
                  onChange={(e) => onInterestRateChange(Number(e.target.value))}
                  className="pr-7"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                  %
                </span>
              </div>
            </div>
          )}

          {rateType === 'dynamic' && onBaseRateChange && onBankMarginChange && (
            <>
              <div>
                <Label htmlFor="baseRate" className="text-sm text-[var(--color-text-secondary)]">
                  WIBOR / WIRON 3M
                </Label>
                <div className="relative mt-1.5">
                  <Input
                    id="baseRate"
                    type="number"
                    step="0.01"
                    value={baseRate}
                    onChange={(e) => onBaseRateChange(Number(e.target.value))}
                    className="pr-7"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                    %
                  </span>
                </div>
              </div>

              <div>
                <Label htmlFor="bankMargin" className="text-sm text-[var(--color-text-secondary)]">
                  Marża banku
                </Label>
                <div className="relative mt-1.5">
                  <Input
                    id="bankMargin"
                    type="number"
                    step="0.01"
                    value={bankMargin}
                    onChange={(e) => onBankMarginChange(Number(e.target.value))}
                    className="pr-7"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                    %
                  </span>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  <span className="font-medium">Całkowite oprocentowanie:</span>{' '}
                  {(baseRate + bankMargin).toFixed(2)}%
                </p>
              </div>
            </>
          )}

          <PeriodInput
            label="Okres kredytowania"
            value={termValue}
            unit={termUnit}
            onValueChange={(value) => onTermMonthsChange(convertToMonths(value, termUnit))}
            onUnitChange={(unit) => {
              onTermUnitChange(unit);
              onTermMonthsChange(convertToMonths(termValue, unit));
            }}
            id="term"
          />
        </div>
      </div>

      {children}
    </div>
  );
}