import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Button } from "./ui/button";
import { PaymentBreakdown } from "../utils/mortgage-calculations";
import { formatCurrency } from "../utils/mortgage-calculations";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface AmortizationTableProps {
  schedule: PaymentBreakdown[];
  rowsPerPage?: number;
}

export function AmortizationTable({ schedule, rowsPerPage = 12 }: AmortizationTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  
  const totalPages = Math.ceil(schedule.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  const displaySchedule = schedule.slice(startIndex, endIndex);
  
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };
  
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  const goToPage = (page: number) => {
    setCurrentPage(page);
  };
  
  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push(-1); // ellipsis
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push(-1); // ellipsis
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push(-1); // ellipsis
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push(-1); // ellipsis
        pages.push(totalPages);
      }
    }
    
    return pages;
  };
  
  return (
    <div className="border border-[var(--color-border)] rounded-lg overflow-hidden bg-white">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[var(--color-surface)]">
              <TableHead className="font-medium">Miesiąc</TableHead>
              <TableHead className="font-medium text-right">Rata</TableHead>
              <TableHead className="font-medium text-right">Kapitał</TableHead>
              <TableHead className="font-medium text-right">Odsetki</TableHead>
              <TableHead className="font-medium text-right">Saldo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displaySchedule.map((row) => (
              <TableRow key={row.month}>
                <TableCell className="font-medium text-[var(--color-text-secondary)]">
                  {row.month}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(row.payment)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-emerald-600">
                  {formatCurrency(row.principal)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-[var(--color-text-tertiary)]">
                  {formatCurrency(row.interest)}
                </TableCell>
                <TableCell className="text-right tabular-nums font-medium">
                  {formatCurrency(row.remainingBalance)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {totalPages > 1 && (
        <div className="p-4 bg-[var(--color-surface)] border-t border-[var(--color-border)]">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[var(--color-text-tertiary)]">
              Pokazano {startIndex + 1}-{Math.min(endIndex, schedule.length)} z {schedule.length} rat
            </p>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <div className="flex items-center gap-1">
                {getPageNumbers().map((page, index) => (
                  page === -1 ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-[var(--color-text-tertiary)]">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => goToPage(page)}
                      className="min-w-[2.5rem]"
                    >
                      {page}
                    </Button>
                  )
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}