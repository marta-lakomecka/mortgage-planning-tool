import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { MortgageCalculator } from "./tabs/MortgageCalculator";
import { OverpaymentAnalysis } from "./tabs/OverpaymentAnalysis";
import { RefinancingComparison } from "./tabs/RefinancingComparison";
import { Calculator } from "lucide-react";
import { RateType } from "./utils/mortgage-calculations";

type PeriodUnit = 'months' | 'years';

export default function App() {
  // Shared state across all tabs
  const [loanAmount, setLoanAmount] = useState(500000);
  const [rateType, setRateType] = useState<RateType>('dynamic');
  const [interestRate, setInterestRate] = useState(7);
  const [baseRate, setBaseRate] = useState(5.85);
  const [bankMargin, setBankMargin] = useState(2.5);
  const [termMonths, setTermMonths] = useState(300); // 25 years = 300 months
  const [termUnit, setTermUnit] = useState<PeriodUnit>('years');

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Header */}
      <header className="bg-white border-b border-[var(--color-border)]">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
                Planer Kredytu Hipotecznego
              </h1>
              <p className="text-sm text-[var(--color-text-tertiary)]">
                Analizuj kredyty, symuluj nadpłaty i porównuj opcje refinansowania
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1400px] mx-auto px-6 py-8">
        <Tabs defaultValue="calculator" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="calculator">Kalkulator Kredytu</TabsTrigger>
            <TabsTrigger value="overpayment">Analiza Nadpłat</TabsTrigger>
            <TabsTrigger value="refinancing">Porównanie Refinansowania</TabsTrigger>
          </TabsList>

          <TabsContent value="calculator">
            <MortgageCalculator
              loanAmount={loanAmount}
              rateType={rateType}
              interestRate={interestRate}
              baseRate={baseRate}
              bankMargin={bankMargin}
              termMonths={termMonths}
              termUnit={termUnit}
              onLoanAmountChange={setLoanAmount}
              onRateTypeChange={setRateType}
              onInterestRateChange={setInterestRate}
              onBaseRateChange={setBaseRate}
              onBankMarginChange={setBankMargin}
              onTermMonthsChange={setTermMonths}
              onTermUnitChange={setTermUnit}
            />
          </TabsContent>

          <TabsContent value="overpayment">
            <OverpaymentAnalysis
              loanAmount={loanAmount}
              rateType={rateType}
              interestRate={interestRate}
              baseRate={baseRate}
              bankMargin={bankMargin}
              termMonths={termMonths}
              termUnit={termUnit}
              onLoanAmountChange={setLoanAmount}
              onRateTypeChange={setRateType}
              onInterestRateChange={setInterestRate}
              onBaseRateChange={setBaseRate}
              onBankMarginChange={setBankMargin}
              onTermMonthsChange={setTermMonths}
              onTermUnitChange={setTermUnit}
            />
          </TabsContent>

          <TabsContent value="refinancing">
            <RefinancingComparison
              defaultLoanAmount={loanAmount}
              defaultRateType={rateType}
              defaultInterestRate={interestRate}
              defaultBaseRate={baseRate}
              defaultBankMargin={bankMargin}
              defaultTermMonths={termMonths}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
