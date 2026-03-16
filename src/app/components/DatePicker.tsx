import * as React from "react";
import { format } from "date-fns";
import { pl } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "./ui/utils";
import { Button } from "./ui/button";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

interface DatePickerProps {
  date: Date | undefined;
  onDateChange: (date: Date | undefined) => void;
  label?: string;
  placeholder?: string;
  mode?: "day" | "month";
}

export function DatePicker({ 
  date, 
  onDateChange, 
  label, 
  placeholder = "Wybierz datę",
  mode = "day" 
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const formatDate = (selectedDate: Date) => {
    if (mode === "month") {
      return format(selectedDate, "LLLL yyyy", { locale: pl });
    }
    return format(selectedDate, "d MMMM yyyy", { locale: pl });
  };

  const handleSelect = (selectedDate: Date | undefined) => {
    onDateChange(selectedDate);
    if (mode === "month") {
      setOpen(false); // Auto-close when selecting month
    }
  };

  return (
    <div>
      {label && (
        <label className="text-sm text-[var(--color-text-secondary)] mb-1.5 block font-medium">
          {label}
        </label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "w-full justify-start text-left font-normal h-10 px-3 border-[var(--color-border)] hover:bg-[var(--color-surface)] hover:border-blue-300",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4 text-[var(--color-text-tertiary)]" />
            {date ? (
              <span className="text-[var(--color-text-primary)]">
                {formatDate(date)}
              </span>
            ) : (
              <span className="text-[var(--color-text-tertiary)]">{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 border-[var(--color-border)] shadow-lg" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleSelect}
            initialFocus
            locale={pl}
            calendarMode={mode}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}