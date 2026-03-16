"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, CaptionProps, useNavigation } from "react-day-picker";

import { cn } from "./utils";
import { buttonVariants } from "./button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Button } from "./button";

function MonthYearCaption({ displayMonth }: CaptionProps) {
  const { goToMonth } = useNavigation();

  const months = [
    "Styczeń",
    "Luty",
    "Marzec",
    "Kwiecień",
    "Maj",
    "Czerwiec",
    "Lipiec",
    "Sierpień",
    "Wrzesień",
    "Październik",
    "Listopad",
    "Grudzień",
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - 10 + i);

  const handleMonthChange = (monthValue: string) => {
    const newDate = new Date(displayMonth);
    newDate.setMonth(parseInt(monthValue));
    goToMonth(newDate);
  };

  const handleYearChange = (yearValue: string) => {
    const newDate = new Date(displayMonth);
    newDate.setFullYear(parseInt(yearValue));
    goToMonth(newDate);
  };

  return (
    <div className="flex justify-center gap-2 items-center py-2">
      <Select
        value={displayMonth.getMonth().toString()}
        onValueChange={handleMonthChange}
      >
        <SelectTrigger className="w-[140px] h-8 text-sm font-semibold border-[var(--color-border)]">
          <SelectValue>{months[displayMonth.getMonth()]}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {months.map((monthName, index) => (
            <SelectItem key={index} value={index.toString()}>
              {monthName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={displayMonth.getFullYear().toString()}
        onValueChange={handleYearChange}
      >
        <SelectTrigger className="w-[100px] h-8 text-sm font-semibold border-[var(--color-border)]">
          <SelectValue>{displayMonth.getFullYear()}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {years.map((yearValue) => (
            <SelectItem key={yearValue} value={yearValue.toString()}>
              {yearValue}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// Month-Year only picker component
function MonthYearPicker({
  selected,
  onSelect,
}: {
  selected: Date | undefined;
  onSelect: ((date: Date | undefined) => void) | undefined;
}) {
  const [currentDate, setCurrentDate] = React.useState(selected || new Date());

  const months = [
    "Styczeń",
    "Luty",
    "Marzec",
    "Kwiecień",
    "Maj",
    "Czerwiec",
    "Lipiec",
    "Sierpień",
    "Wrzesień",
    "Październik",
    "Listopad",
    "Grudzień",
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 50 }, (_, i) => currentYear - 10 + i);

  const handleMonthClick = (monthIndex: number) => {
    const newDate = new Date(currentDate.getFullYear(), monthIndex, 1);
    if (onSelect) {
      onSelect(newDate);
    }
  };

  const handleYearChange = (yearValue: string) => {
    const newDate = new Date(parseInt(yearValue), currentDate.getMonth(), 1);
    setCurrentDate(newDate);
  };

  const selectedMonth = selected?.getMonth();
  const selectedYear = selected?.getFullYear();

  return (
    <div className="p-4 space-y-4">
      {/* Year selector */}
      <div className="flex justify-center">
        <Select
          value={currentDate.getFullYear().toString()}
          onValueChange={handleYearChange}
        >
          <SelectTrigger className="w-[140px] h-9 text-sm font-semibold border-[var(--color-border)]">
            <SelectValue>{currentDate.getFullYear()}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {years.map((yearValue) => (
              <SelectItem key={yearValue} value={yearValue.toString()}>
                {yearValue}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Month grid */}
      <div className="grid grid-cols-3 gap-2">
        {months.map((monthName, index) => {
          const isSelected =
            selectedMonth === index && selectedYear === currentDate.getFullYear();
          const isCurrentMonth =
            new Date().getMonth() === index && new Date().getFullYear() === currentDate.getFullYear();

          return (
            <Button
              key={index}
              variant="outline"
              onClick={() => handleMonthClick(index)}
              className={cn(
                "h-12 text-sm font-medium transition-all",
                isSelected
                  ? "bg-blue-600 text-white hover:bg-blue-700 hover:text-white border-blue-600"
                  : "bg-white hover:bg-[var(--color-surface)] border-[var(--color-border)]",
                isCurrentMonth && !isSelected && "border-blue-400 bg-blue-50"
              )}
            >
              {monthName}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

type CalendarMode = "day" | "month";

interface CalendarProps extends React.ComponentProps<typeof DayPicker> {
  calendarMode?: CalendarMode;
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  calendarMode = "day",
  ...props
}: CalendarProps) {
  // If month mode, show the month-year picker
  if (calendarMode === "month") {
    return (
      <MonthYearPicker
        selected={props.selected as Date | undefined}
        onSelect={props.onSelect as (date: Date | undefined) => void}
      />
    );
  }

  // Default day picker
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-4", className)}
      classNames={{
        months: "flex flex-col sm:flex-row gap-4",
        month: "flex flex-col gap-4",
        caption: "flex justify-center pt-1 relative items-center w-full",
        caption_label: "text-sm font-semibold text-[var(--color-text-primary)]",
        nav: "flex items-center gap-1",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "size-8 bg-white p-0 hover:bg-[var(--color-surface)] border-[var(--color-border)]",
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse",
        head_row: "flex w-full",
        head_cell:
          "text-[var(--color-text-tertiary)] rounded-md w-10 font-medium text-xs uppercase tracking-wide",
        row: "flex w-full mt-1",
        cell: cn(
          "relative p-0 text-center text-sm focus-within:relative focus-within:z-20",
          props.mode === "range"
            ? "[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
            : "[&:has([aria-selected])]:rounded-md",
        ),
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "size-10 p-0 font-normal hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)] rounded-md",
        ),
        day_range_start:
          "day-range-start rounded-l-md",
        day_range_end:
          "day-range-end rounded-r-md",
        day_selected:
          "bg-blue-600 text-white hover:bg-blue-700 hover:text-white focus:bg-blue-600 focus:text-white rounded-md font-semibold",
        day_today: "bg-[var(--color-surface)] text-[var(--color-text-primary)] font-semibold rounded-md",
        day_outside:
          "text-[var(--color-text-tertiary)] opacity-40 aria-selected:bg-blue-100 aria-selected:text-blue-900 aria-selected:opacity-100",
        day_disabled: "text-[var(--color-text-tertiary)] opacity-30",
        day_range_middle:
          "aria-selected:bg-blue-100 aria-selected:text-blue-900 rounded-none",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        Caption: MonthYearCaption,
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}

export { Calendar };
export type { CalendarMode };