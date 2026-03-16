// Mortgage calculation utilities

export type RateType = 'fixed' | 'dynamic';

export interface OneOffPayment {
  amount: number;
  month: number; // Which month of the loan to apply this payment
}

export interface MortgageParams {
  loanAmount: number;
  rateType: RateType;
  // For fixed rate
  interestRate?: number; // Annual percentage
  // For dynamic rate
  baseRate?: number; // WIBOR or WIRON
  bankMargin?: number; // Bank margin
  termYears: number;
  termMonths?: number;
  overpaymentMonthly?: number;
  overpaymentInterval?: number; // Every X months (default 1 = every month)
  overpaymentYearly?: number; // Deprecated - kept for backwards compatibility
  oneOffPayments?: OneOffPayment[]; // Multiple one-off payments at specific months
}

export interface PaymentBreakdown {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  remainingBalance: number;
  totalPaid: number;
  totalInterest: number;
}

export interface YearlyBreakdown {
  year: number;
  principal: number;
  interest: number;
  totalPayment: number;
}

export interface MortgageResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: PaymentBreakdown[];
  yearlySchedule: YearlyBreakdown[];
  payoffMonth: number;
}

function getEffectiveInterestRate(params: MortgageParams): number {
  if (params.rateType === 'fixed') {
    return params.interestRate || 0;
  } else {
    return (params.baseRate || 0) + (params.bankMargin || 0);
  }
}

export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  termYears: number,
  termMonths: number = 0
): number {
  if (annualRate === 0) {
    return principal / (termYears * 12 + termMonths);
  }
  
  const monthlyRate = annualRate / 100 / 12;
  const numPayments = termYears * 12 + termMonths;
  
  return (
    (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1)
  );
}

export function generateAmortizationSchedule(params: MortgageParams): MortgageResult {
  const { 
    loanAmount, 
    termYears, 
    termMonths = 0, 
    overpaymentMonthly = 0, 
    overpaymentInterval = 1,
    overpaymentYearly = 0,
    oneOffPayments = []
  } = params;
  
  const effectiveRate = getEffectiveInterestRate(params);
  const monthlyRate = effectiveRate / 100 / 12;
  const basePayment = calculateMonthlyPayment(loanAmount, effectiveRate, termYears, termMonths);
  
  let balance = loanAmount;
  let totalPaid = 0;
  let totalInterest = 0;
  const schedule: PaymentBreakdown[] = [];
  
  let month = 1;
  const maxMonths = (termYears * 12 + termMonths) * 2; // Safety limit
  
  while (balance > 0.01 && month <= maxMonths) {
    const interestPayment = balance * monthlyRate;
    let principalPayment = basePayment - interestPayment;
    
    // Add recurring overpayments based on interval
    let overpayment = 0;
    if (overpaymentMonthly > 0 && month % overpaymentInterval === 0) {
      overpayment += overpaymentMonthly;
    }
    
    // Legacy: yearly overpayment (kept for backwards compatibility)
    if (overpaymentYearly > 0 && month % 12 === 0) {
      overpayment += overpaymentYearly;
    }
    
    // Add one-off payments for this month
    const oneOffForThisMonth = oneOffPayments.filter(p => p.month === month);
    oneOffForThisMonth.forEach(p => {
      overpayment += p.amount;
    });
    
    principalPayment += overpayment;
    
    // Don't overpay beyond remaining balance
    if (principalPayment > balance) {
      principalPayment = balance;
    }
    
    const totalPayment = interestPayment + principalPayment;
    balance -= principalPayment;
    totalPaid += totalPayment;
    totalInterest += interestPayment;
    
    schedule.push({
      month,
      payment: totalPayment,
      principal: principalPayment,
      interest: interestPayment,
      remainingBalance: Math.max(0, balance),
      totalPaid,
      totalInterest,
    });
    
    month++;
  }

  // Generate yearly schedule
  const yearlySchedule: YearlyBreakdown[] = [];
  let currentYear = 1;
  let yearPrincipal = 0;
  let yearInterest = 0;
  let yearPayment = 0;

  schedule.forEach((monthData, index) => {
    yearPrincipal += monthData.principal;
    yearInterest += monthData.interest;
    yearPayment += monthData.payment;

    // At end of year or end of schedule
    if ((index + 1) % 12 === 0 || index === schedule.length - 1) {
      yearlySchedule.push({
        year: currentYear,
        principal: yearPrincipal,
        interest: yearInterest,
        totalPayment: yearPayment,
      });
      currentYear++;
      yearPrincipal = 0;
      yearInterest = 0;
      yearPayment = 0;
    }
  });
  
  return {
    monthlyPayment: basePayment,
    totalPayment: totalPaid,
    totalInterest,
    schedule,
    yearlySchedule,
    payoffMonth: schedule.length,
  };
}

export function compareScenarios(
  baseline: MortgageParams,
  alternative: MortgageParams
) {
  const baselineResult = generateAmortizationSchedule(baseline);
  const alternativeResult = generateAmortizationSchedule(alternative);
  
  return {
    baseline: baselineResult,
    alternative: alternativeResult,
    interestSaved: baselineResult.totalInterest - alternativeResult.totalInterest,
    monthsSaved: baselineResult.payoffMonth - alternativeResult.payoffMonth,
    totalSaved: baselineResult.totalPayment - alternativeResult.totalPayment,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatMonthsToYearsMonths(months: number): string {
  const years = Math.floor(months / 12);
  const remainingMonths = months % 12;
  
  if (years === 0) {
    return `${remainingMonths} ${remainingMonths === 1 ? 'miesiąc' : remainingMonths < 5 ? 'miesiące' : 'miesięcy'}`;
  }
  if (remainingMonths === 0) {
    return `${years} ${years === 1 ? 'rok' : years < 5 ? 'lata' : 'lat'}`;
  }
  return `${years} ${years === 1 ? 'rok' : years < 5 ? 'lata' : 'lat'} ${remainingMonths} mies.`;
}