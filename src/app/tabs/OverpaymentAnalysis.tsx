import { useState, useMemo } from "react";
import { ControlPanel } from "../components/ControlPanel";
import { InsightCard } from "../components/InsightCard";
import { AmortizationTable } from "../components/AmortizationTable";
import { BalanceChartWithFilter } from "../components/BalanceChartWithFilter";
import { YearlyBreakdownChartWithFilter } from "../components/YearlyBreakdownChartWithFilter";
import { OneOffPaymentInput, OneOffPaymentWithDate } from "../components/OneOffPaymentInput";
import { DatePicker } from "../components/DatePicker";
import { Label } from "../components/ui/label";
import { Input } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  generateAmortizationSchedule,
  formatCurrency,
  formatMonthsToYearsMonths,
  compareScenarios,
  RateType,
  OneOffPayment,
} from "../utils/mortgage-calculations";
import { TrendingDown, Calendar, Sparkles, DollarSign } from "lucide-react";
import { differenceInMonths } from "date-fns";

type PeriodUnit = 'months' | 'years';

interface OverpaymentAnalysisProps {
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

export function OverpaymentAnalysis({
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
}: OverpaymentAnalysisProps) {
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [recurringPayment, setRecurringPayment] = useState(1000);
  const [recurringInterval, setRecurringInterval] = useState(1); // Every X months
  const [oneOffPayments, setOneOffPayments] = useState<OneOffPaymentWithDate[]>([]);

  // Convert one-off payments with dates to payments with month numbers
  const oneOffPaymentsForCalculation: OneOffPayment[] = useMemo(() => {
    return oneOffPayments.map(payment => ({
      amount: payment.amount,
      month: differenceInMonths(payment.date, startDate) + 1, // +1 because loan months start at 1
    }));
  }, [oneOffPayments, startDate]);

  const comparison = useMemo(() => {
    const years = Math.floor(termMonths / 12);
    const months = termMonths % 12;
    
    return compareScenarios(
      { loanAmount, rateType, interestRate, baseRate, bankMargin, termYears: years, termMonths: months },
      {
        loanAmount,
        rateType,
        interestRate,
        baseRate,
        bankMargin,
        termYears: years,
        termMonths: months,
        overpaymentMonthly: recurringPayment,
        overpaymentInterval: recurringInterval,
        oneOffPayments: oneOffPaymentsForCalculation,
      }
    );
  }, [loanAmount, rateType, interestRate, baseRate, bankMargin, termMonths, recurringPayment, recurringInterval, oneOffPaymentsForCalculation]);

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
              <div className="pt-6 border-t border-[var(--color-border)] space-y-6">
                <DatePicker
                  date={startDate}
                  onDateChange={(date) => date && setStartDate(date)}
                  label="Data rozpoczęcia kredytu"
                  placeholder="Wybierz datę"
                />

                <div>
                  <h3 className="text-sm font-medium text-[var(--color-text-secondary)] mb-4">
                    Strategia nadpłat
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="recurringPayment" className="text-sm text-[var(--color-text-secondary)]">
                        Cykliczna nadpłata
                      </Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="recurringPayment"
                          type="number"
                          value={recurringPayment}
                          onChange={(e) => setRecurringPayment(Number(e.target.value))}
                          className="pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                          PLN
                        </span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="recurringInterval" className="text-sm text-[var(--color-text-secondary)]">
                        Interwał (co ile miesięcy)
                      </Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="recurringInterval"
                          type="number"
                          min="1"
                          value={recurringInterval}
                          onChange={(e) => setRecurringInterval(Math.max(1, Number(e.target.value)))}
                          className="pr-24"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]">
                          {recurringInterval === 1 ? 'miesiąc' : recurringInterval < 5 ? 'miesiące' : 'miesięcy'}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--color-text-tertiary)] mt-1.5">
                        {recurringInterval === 1 
                          ? 'Nadpłata co miesiąc' 
                          : `Nadpłata co ${recurringInterval} ${recurringInterval < 5 ? 'miesiące' : 'miesięcy'}`}
                      </p>
                    </div>

                    <div className="pt-4">
                      <OneOffPaymentInput
                        payments={oneOffPayments}
                        startDate={startDate}
                        onPaymentsChange={setOneOffPayments}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </ControlPanel>
          </div>
        </div>

        {/* Right: Visualization */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-[var(--color-border)] p-6">
            <div className="mb-4">
              <h3 className="text-sm font-medium text-[var(--color-text-secondary)]">
                Porównanie sald
              </h3>
              <p className="text-sm text-[var(--color-text-tertiary)] mt-1">
                Standardowa spłata vs. strategia z nadpłatami
              </p>
            </div>
            <Tabs defaultValue="balance" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="balance">Saldo kredytu</TabsTrigger>
                <TabsTrigger value="yearly">Roczny podział</TabsTrigger>
              </TabsList>
              <TabsContent value="balance">
                <BalanceChartWithFilter
                  schedule={comparison.baseline.schedule}
                  comparisonSchedule={comparison.alternative.schedule}
                  comparisonLabel="Z nadpłatami"
                  startDate={startDate}
                />
              </TabsContent>
              <TabsContent value="yearly">
                <YearlyBreakdownChartWithFilter yearlySchedule={comparison.alternative.yearlySchedule} startDate={startDate} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InsightCard
          title="Zaoszczędzone odsetki"
          value={formatCurrency(comparison.interestSaved)}
          subtitle="względem standardowej spłaty"
          icon={Sparkles}
          trend="positive"
        />
        <InsightCard
          title="Skrócenie okresu"
          value={formatMonthsToYearsMonths(comparison.monthsSaved)}
          subtitle="Wcześniejsza spłata"
          icon={Calendar}
          trend="positive"
        />
        <InsightCard
          title="Całkowite oszczędności"
          value={formatCurrency(comparison.totalSaved)}
          subtitle="Odsetki + prowizje"
          icon={TrendingDown}
          trend="positive"
        />
        <InsightCard
          title="Nowy termin spłaty"
          value={formatMonthsToYearsMonths(comparison.alternative.payoffMonth)}
          subtitle={`${comparison.alternative.payoffMonth} rat`}
          icon={DollarSign}
        />
      </div>

      {/* Comparison Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Standardowa spłata</h3>
          <AmortizationTable schedule={comparison.baseline.schedule} rowsPerPage={12} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Z nadpłatami</h3>
          <AmortizationTable schedule={comparison.alternative.schedule} rowsPerPage={12} />
        </div>
      </div>
    </div>
  );
}