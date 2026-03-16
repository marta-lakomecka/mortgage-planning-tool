import { useState } from "react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { DatePicker } from "./DatePicker";
import { Plus, Trash2 } from "lucide-react";
import { formatCurrency } from "../utils/mortgage-calculations";
import { differenceInMonths } from "date-fns";

export interface OneOffPaymentWithDate {
  id: string;
  amount: number;
  date: Date;
}

interface OneOffPaymentInputProps {
  payments: OneOffPaymentWithDate[];
  startDate: Date;
  onPaymentsChange: (payments: OneOffPaymentWithDate[]) => void;
}

export function OneOffPaymentInput({ payments, startDate, onPaymentsChange }: OneOffPaymentInputProps) {
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newDate, setNewDate] = useState<Date | undefined>(undefined);

  const addPayment = () => {
    if (newAmount > 0 && newDate && newDate >= startDate) {
      const newPayment: OneOffPaymentWithDate = {
        id: Date.now().toString(),
        amount: newAmount,
        date: newDate,
      };
      onPaymentsChange([...payments, newPayment]);
      setNewAmount(0);
      setNewDate(undefined);
    }
  };

  const removePayment = (id: string) => {
    onPaymentsChange(payments.filter(p => p.id !== id));
  };

  const sortedPayments = [...payments].sort((a, b) => a.date.getTime() - b.date.getTime());

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-sm text-[var(--color-text-secondary)] mb-2 block">
          Jednorazowe nadpłaty
        </Label>
        
        {/* Add new payment form */}
        <div className="space-y-3 p-4 bg-[var(--color-surface)] rounded-lg border border-[var(--color-border)]">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="oneOffAmount" className="text-xs text-[var(--color-text-tertiary)]">
                Kwota
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="oneOffAmount"
                  type="number"
                  value={newAmount || ''}
                  onChange={(e) => setNewAmount(Number(e.target.value))}
                  placeholder="0"
                  className="pr-12"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] text-sm">
                  PLN
                </span>
              </div>
            </div>
            <div>
              <Label className="text-xs text-[var(--color-text-tertiary)] mb-1.5 block">
                Data
              </Label>
              <DatePicker
                date={newDate}
                onDateChange={setNewDate}
                placeholder="Wybierz datę"
              />
            </div>
          </div>
          <Button
            onClick={addPayment}
            disabled={!newAmount || !newDate || newDate < startDate}
            variant="outline"
            size="sm"
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Dodaj nadpłatę
          </Button>
        </div>
      </div>

      {/* List of existing payments */}
      {sortedPayments.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-[var(--color-text-tertiary)]">
            Zaplanowane nadpłaty ({sortedPayments.length})
          </Label>
          <div className="space-y-2">
            {sortedPayments.map((payment) => {
              const monthsFromStart = differenceInMonths(payment.date, startDate);
              return (
                <div
                  key={payment.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-[var(--color-border)]"
                >
                  <div className="flex-1">
                    <p className="font-medium text-sm">{formatCurrency(payment.amount)}</p>
                    <p className="text-xs text-[var(--color-text-tertiary)]">
                      {payment.date.toLocaleDateString('pl-PL', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                      {' '}
                      (miesiąc {monthsFromStart + 1})
                    </p>
                  </div>
                  <Button
                    onClick={() => removePayment(payment.id)}
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
