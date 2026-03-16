import { useMemo, useState } from "react";
import { ControlPanel } from "../components/ControlPanel";
import { InsightCard } from "../components/InsightCard";
import { AmortizationTable } from "../components/AmortizationTable";
import { BalanceChartWithFilter } from "../components/BalanceChartWithFilter";
import { PaymentBreakdownChartWithFilter } from "../components/PaymentBreakdownChartWithFilter";
import { YearlyBreakdownChartWithFilter } from "../components/YearlyBreakdownChartWithFilter";
import { DatePicker } from "../components/DatePicker";
import {
  generateAmortizationSchedule,
  formatCurrency,
  formatMonthsToYearsMonths,
  RateType,
} from "../utils/mortgage-calculations";
import { DollarSign, Calendar, TrendingDown, Percent } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

type PeriodUnit = 'months' | 'years';

interface MortgageCalculatorProps {
  loanAmount: number;
  rateType: RateType;
  interestRate: number;
  baseRate: number;
  bankMargin: number;
  termMonths: number;
  termUnit: PeriodUnit;
  onLoanAmountChange: (value: number) => void;
  onRateTypeChange: (value: RateType) => void;
  onInterestRateChange: (value: number) => void;
  onBaseRateChange: (value: number) => void;
  onBankMarginChange: (value: number) => void;
  onTermMonthsChange: (value: number) => void;
  onTermUnitChange: (value: PeriodUnit) => void;
}

export function MortgageCalculator({
  loanAmount,
  rateType,
  interestRate,
  baseRate,
  bankMargin,
  termMonths,
  termUnit,
  onLoanAmountChange,
  onRateTypeChange,
  onInterestRateChange,
  onBaseRateChange,
  onBankMarginChange,
  onTermMonthsChange,
  onTermUnitChange,
}: MortgageCalculatorProps) {
  const [startDate, setStartDate] = useState<Date | undefined>(new Date());

  const result = useMemo(() => {
    const years = Math.floor(termMonths / 12);
    const months = termMonths % 12;
    
    return generateAmortizationSchedule({
      loanAmount,
      rateType,
      interestRate,
      baseRate,
      bankMargin,
      termYears: years,
      termMonths: months,
    });
  }, [loanAmount, rateType, interestRate, baseRate, bankMargin, termMonths]);

  return (
    <div className="space-y-8">
      {/* Main Analysis Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Controls */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-[var(--color-border)] p-6">
            <ControlPanel
              loanAmount={loanAmount}
              rateType={rateType}
              interestRate={interestRate}
              baseRate={baseRate}
              bankMargin={bankMargin}
              termMonths={termMonths}
              termUnit={termUnit}
              onLoanAmountChange={onLoanAmountChange}
              onRateTypeChange={onRateTypeChange}
              onInterestRateChange={onInterestRateChange}
              onBaseRateChange={onBaseRateChange}
              onBankMarginChange={onBankMarginChange}
              onTermMonthsChange={onTermMonthsChange}
              onTermUnitChange={onTermUnitChange}
            >
              <div className="pt-6 border-t border-[var(--color-border)]">
                <DatePicker
                  date={startDate}
                  onDateChange={setStartDate}
                  label="Data rozpoczęcia kredytu"
                  placeholder="Wybierz datę"
                />
              </div>
            </ControlPanel>
          </div>
        </div>

        {/* Right: Visualization */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-[var(--color-border)] p-6">
            <Tabs defaultValue="balance" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="balance">Saldo kredytu</TabsTrigger>
                <TabsTrigger value="breakdown">Podział raty</TabsTrigger>
                <TabsTrigger value="yearly">Roczny podział</TabsTrigger>
              </TabsList>
              <TabsContent value="balance">
                <BalanceChartWithFilter schedule={result.schedule} startDate={startDate} />
              </TabsContent>
              <TabsContent value="breakdown">
                <PaymentBreakdownChartWithFilter schedule={result.schedule} startDate={startDate} />
              </TabsContent>
              <TabsContent value="yearly">
                <YearlyBreakdownChartWithFilter yearlySchedule={result.yearlySchedule} startDate={startDate} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InsightCard
          title="Miesięczna rata"
          value={formatCurrency(result.monthlyPayment)}
          subtitle="Kapitał + odsetki"
          icon={DollarSign}
        />
        <InsightCard
          title="Całkowita spłata"
          value={formatCurrency(result.totalPayment)}
          subtitle={`W ciągu ${formatMonthsToYearsMonths(result.payoffMonth)}`}
          icon={TrendingDown}
        />
        <InsightCard
          title="Suma odsetek"
          value={formatCurrency(result.totalInterest)}
          subtitle={`${((result.totalInterest / loanAmount) * 100).toFixed(1)}% kapitału`}
          icon={Percent}
        />
        <InsightCard
          title="Okres kredytowania"
          value={formatMonthsToYearsMonths(result.payoffMonth)}
          subtitle={`${result.payoffMonth} rat`}
          icon={Calendar}
        />
      </div>

      {/* Amortization Table */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Harmonogram spłat</h3>
        <AmortizationTable schedule={result.schedule} rowsPerPage={12} />
      </div>
    </div>
  );
}