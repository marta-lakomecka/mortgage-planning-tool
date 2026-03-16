import { useState, useMemo } from "react";
import { InsightCard } from "../components/InsightCard";
import { AmortizationTable } from "../components/AmortizationTable";
import { BalanceChartWithFilter } from "../components/BalanceChartWithFilter";
import { YearlyBreakdownChartWithFilter } from "../components/YearlyBreakdownChartWithFilter";
import { PeriodInput, convertToMonths, convertFromMonths } from "../components/PeriodInput";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  generateAmortizationSchedule,
  formatCurrency,
  formatMonthsToYearsMonths,
  RateType,
} from "../utils/mortgage-calculations";
import { TrendingDown, AlertCircle, DollarSign, Calculator } from "lucide-react";

type PeriodUnit = 'months' | 'years';

interface RefinancingComparisonProps {
  defaultLoanAmount: number;
  defaultRateType: RateType;
  defaultInterestRate: number;
  defaultBaseRate: number;
  defaultBankMargin: number;
  defaultTermMonths: number;
}

export function RefinancingComparison({
  defaultLoanAmount,
  defaultRateType,
  defaultInterestRate,
  defaultBaseRate,
  defaultBankMargin,
  defaultTermMonths,
}: RefinancingComparisonProps) {
  const [startDate] = useState<Date>(new Date());
  
  // Current mortgage - use defaults from shared state
  const [currentLoanAmount, setCurrentLoanAmount] = useState(defaultLoanAmount * 0.9); // 90% remaining
  const [currentRateType, setCurrentRateType] = useState<RateType>(defaultRateType);
  const [currentInterestRate, setCurrentInterestRate] = useState(defaultInterestRate);
  const [currentBaseRate, setCurrentBaseRate] = useState(defaultBaseRate);
  const [currentBankMargin, setCurrentBankMargin] = useState(defaultBankMargin);
  const [currentTermMonths, setCurrentTermMonths] = useState(Math.max(12, defaultTermMonths - 24)); // 2 years less
  const [currentTermUnit, setCurrentTermUnit] = useState<PeriodUnit>('years');

  // New mortgage
  const [newRateType, setNewRateType] = useState<RateType>('fixed');
  const [newInterestRate, setNewInterestRate] = useState(6.5);
  const [newBaseRate, setNewBaseRate] = useState(5.75);
  const [newBankMargin, setNewBankMargin] = useState(1.8);
  const [newTermMonths, setNewTermMonths] = useState(defaultTermMonths);
  const [newTermUnit, setNewTermUnit] = useState<PeriodUnit>('years');
  const [closingCosts, setClosingCosts] = useState(8000);

  const comparison = useMemo(() => {
    const currentYears = Math.floor(currentTermMonths / 12);
    const currentMonths = currentTermMonths % 12;
    const newYears = Math.floor(newTermMonths / 12);
    const newMonths = newTermMonths % 12;

    const current = generateAmortizationSchedule({
      loanAmount: currentLoanAmount,
      rateType: currentRateType,
      interestRate: currentInterestRate,
      baseRate: currentBaseRate,
      bankMargin: currentBankMargin,
      termYears: currentYears,
      termMonths: currentMonths,
    });

    const refinanced = generateAmortizationSchedule({
      loanAmount: currentLoanAmount + closingCosts,
      rateType: newRateType,
      interestRate: newInterestRate,
      baseRate: newBaseRate,
      bankMargin: newBankMargin,
      termYears: newYears,
      termMonths: newMonths,
    });

    const monthlyPaymentSavings = current.monthlyPayment - refinanced.monthlyPayment;
    const breakEvenMonths = closingCosts / Math.abs(monthlyPaymentSavings);

    return {
      current,
      refinanced,
      monthlyPaymentSavings,
      breakEvenMonths: Math.ceil(breakEvenMonths),
      lifetimeSavings: current.totalPayment - refinanced.totalPayment,
    };
  }, [
    currentLoanAmount,
    currentRateType,
    currentInterestRate,
    currentBaseRate,
    currentBankMargin,
    currentTermMonths,
    newRateType,
    newInterestRate,
    newBaseRate,
    newBankMargin,
    newTermMonths,
    closingCosts,
  ]);

  const isWorthRefinancing = comparison.lifetimeSavings > 0;

  return (
    <div className="space-y-8">
      {/* Main Analysis Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Controls */}
        <div className="lg:col-span-1">
          <div className="space-y-6">
            {/* Current Mortgage */}
            <div className="bg-white rounded-lg border border-[var(--color-border)] p-6">
              <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-4">
                Obecny kredyt
              </h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currentBalance" className="text-sm text-[var(--color-text-secondary)]">
                    Pozostałe saldo
                  </Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="currentBalance"
                      type="number"
                      value={currentLoanAmount}
                      onChange={(e) => setCurrentLoanAmount(Number(e.target.value))}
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
                  <RadioGroup value={currentRateType} onValueChange={(value) => setCurrentRateType(value as RateType)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="fixed" id="current-fixed" />
                      <Label htmlFor="current-fixed" className="font-normal cursor-pointer">Stałe</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="dynamic" id="current-dynamic" />
                      <Label htmlFor="current-dynamic" className="font-normal cursor-pointer">Zmienne</Label>
                    </div>
                  </RadioGroup>
                </div>

                {currentRateType === 'fixed' ? (
                  <div>
                    <Label htmlFor="currentRate" className="text-sm text-[var(--color-text-secondary)]">
                      Oprocentowanie
                    </Label>
                    <div className="relative mt-1.5">
                      <Input
                        id="currentRate"
                        type="number"
                        step="0.01"
                        value={currentInterestRate}
                        onChange={(e) => setCurrentInterestRate(Number(e.target.value))}
                        className="pr-7"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">%</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="currentBaseRate" className="text-sm text-[var(--color-text-secondary)]">
                        WIBOR / WIRON 3M
                      </Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="currentBaseRate"
                          type="number"
                          step="0.01"
                          value={currentBaseRate}
                          onChange={(e) => setCurrentBaseRate(Number(e.target.value))}
                          className="pr-7"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">%</span>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="currentMargin" className="text-sm text-[var(--color-text-secondary)]">
                        Marża banku
                      </Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="currentMargin"
                          type="number"
                          step="0.01"
                          value={currentBankMargin}
                          onChange={(e) => setCurrentBankMargin(Number(e.target.value))}
                          className="pr-7"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">%</span>
                      </div>
                    </div>
                  </>
                )}

                <PeriodInput
                  label="Pozostały okres"
                  value={convertFromMonths(currentTermMonths, currentTermUnit)}
                  unit={currentTermUnit}
                  onValueChange={(value) => setCurrentTermMonths(convertToMonths(value, currentTermUnit))}
                  onUnitChange={(unit) => {
                    setCurrentTermUnit(unit);
                    setCurrentTermMonths(convertToMonths(convertFromMonths(currentTermMonths, currentTermUnit), unit));
                  }}
                  id="currentTerm"
                />
              </div>
            </div>

            {/* New Mortgage */}
            <div className="bg-white rounded-lg border border-[var(--color-border)] p-6">
              <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-4">
                Warunki refinansowania
              </h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-sm text-[var(--color-text-secondary)] mb-3 block">
                    Typ oprocentowania
                  </Label>
                  <RadioGroup value={newRateType} onValueChange={(value) => setNewRateType(value as RateType)}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="fixed" id="new-fixed" />
                      <Label htmlFor="new-fixed" className="font-normal cursor-pointer">Stałe</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="dynamic" id="new-dynamic" />
                      <Label htmlFor="new-dynamic" className="font-normal cursor-pointer">Zmienne</Label>
                    </div>
                  </RadioGroup>
                </div>

                {newRateType === 'fixed' ? (
                  <div>
                    <Label htmlFor="newRate" className="text-sm text-[var(--color-text-secondary)]">
                      Nowe oprocentowanie
                    </Label>
                    <div className="relative mt-1.5">
                      <Input
                        id="newRate"
                        type="number"
                        step="0.01"
                        value={newInterestRate}
                        onChange={(e) => setNewInterestRate(Number(e.target.value))}
                        className="pr-7"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">%</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <Label htmlFor="newBaseRate" className="text-sm text-[var(--color-text-secondary)]">
                        WIBOR / WIRON 3M
                      </Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="newBaseRate"
                          type="number"
                          step="0.01"
                          value={newBaseRate}
                          onChange={(e) => setNewBaseRate(Number(e.target.value))}
                          className="pr-7"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">%</span>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="newMargin" className="text-sm text-[var(--color-text-secondary)]">
                        Marża banku
                      </Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="newMargin"
                          type="number"
                          step="0.01"
                          value={newBankMargin}
                          onChange={(e) => setNewBankMargin(Number(e.target.value))}
                          className="pr-7"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">%</span>
                      </div>
                    </div>
                  </>
                )}

                <PeriodInput
                  label="Nowy okres kredytowania"
                  value={convertFromMonths(newTermMonths, newTermUnit)}
                  unit={newTermUnit}
                  onValueChange={(value) => setNewTermMonths(convertToMonths(value, newTermUnit))}
                  onUnitChange={(unit) => {
                    setNewTermUnit(unit);
                    setNewTermMonths(convertToMonths(convertFromMonths(newTermMonths, newTermUnit), unit));
                  }}
                  id="newTerm"
                />

                <div>
                  <Label htmlFor="closingCosts" className="text-sm text-[var(--color-text-secondary)]">
                    Koszty refinansowania
                  </Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="closingCosts"
                      type="number"
                      value={closingCosts}
                      onChange={(e) => setClosingCosts(Number(e.target.value))}
                      className="pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                      PLN
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Visualization */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-[var(--color-border)] p-6">
            <div className="mb-4">
              <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">
                Porównanie refinansowania
              </h3>
              <p className="text-sm text-[var(--color-text-tertiary)] mt-1">
                Obecny kredyt vs. refinansowany kredyt
              </p>
            </div>
            <Tabs defaultValue="balance" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="balance">Saldo kredytu</TabsTrigger>
                <TabsTrigger value="yearly-current">Roczny (obecny)</TabsTrigger>
                <TabsTrigger value="yearly-new">Roczny (nowy)</TabsTrigger>
              </TabsList>
              <TabsContent value="balance">
                <BalanceChartWithFilter
                  schedule={comparison.current.schedule}
                  comparisonSchedule={comparison.refinanced.schedule}
                  comparisonLabel="Refinansowany"
                  startDate={startDate}
                />
              </TabsContent>
              <TabsContent value="yearly-current">
                <YearlyBreakdownChartWithFilter yearlySchedule={comparison.current.yearlySchedule} startDate={startDate} />
              </TabsContent>
              <TabsContent value="yearly-new">
                <YearlyBreakdownChartWithFilter yearlySchedule={comparison.refinanced.yearlySchedule} startDate={startDate} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InsightCard
          title="Zmiana miesięcznej raty"
          value={formatCurrency(Math.abs(comparison.monthlyPaymentSavings))}
          subtitle={comparison.monthlyPaymentSavings > 0 ? "Niższa rata" : "Wyższa rata"}
          icon={DollarSign}
          trend={comparison.monthlyPaymentSavings > 0 ? "positive" : "negative"}
        />
        <InsightCard
          title="Próg rentowności"
          value={formatMonthsToYearsMonths(comparison.breakEvenMonths)}
          subtitle="Do zwrotu kosztów"
          icon={Calculator}
        />
        <InsightCard
          title="Oszczędności całkowite"
          value={formatCurrency(Math.abs(comparison.lifetimeSavings))}
          subtitle={isWorthRefinancing ? "Łączne oszczędności" : "Łączny koszt wzrost"}
          icon={TrendingDown}
          trend={isWorthRefinancing ? "positive" : "negative"}
        />
        <InsightCard
          title={isWorthRefinancing ? "Zalecane" : "Niezalecane"}
          value={isWorthRefinancing ? "✓" : "✗"}
          subtitle={
            isWorthRefinancing
              ? "Refinansowanie ma sens"
              : "Pozostań przy obecnym kredycie"
          }
          icon={AlertCircle}
          trend={isWorthRefinancing ? "positive" : "negative"}
        />
      </div>

      {/* Comparison Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Obecny kredyt</h3>
          <AmortizationTable schedule={comparison.current.schedule} rowsPerPage={12} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Refinansowany kredyt</h3>
          <AmortizationTable schedule={comparison.refinanced.schedule} rowsPerPage={12} />
        </div>
      </div>
    </div>
  );
}