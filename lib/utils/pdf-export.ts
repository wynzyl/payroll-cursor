import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface EmployeeDeduction {
  employee: {
    firstName: string;
    lastName: string;
  };
  sss: number;
  philhealth: number;
  loan1: number;
  loan2: number;
  cashAdvance: number;
}

interface Totals {
  sss: number;
  philhealth: number;
  loan1: number;
  loan2: number;
  cashAdvance: number;
}

// Helper function to format currency (matches ReportsClient format)
function formatCurrency(value: number | null | undefined): string {
  const numValue = value ?? 0;
  if (Math.abs(numValue) < 0.01) {
    return '-';
  }
  return numValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Get month name from number (1-12)
function getMonthName(month: number): string {
  const date = new Date(2000, month - 1, 1);
  return date.toLocaleString('en-US', { month: 'long' });
}

export function generatePayrollDeductionsPDF(
  employeeDeductions: EmployeeDeduction[],
  totals: Totals,
  month: number,
  year: number,
  employeeFilter: string,
  employeeName?: string
): void {
  // Create PDF with letter size (8.5" x 11")
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter'
  });
  
  // Compact title
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Payroll Deductions Report', 14, 15);
  
  // Period information - compact
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const periodText = `Period: ${getMonthName(month)} ${year}`;
  let yPos = 22;
  doc.text(periodText, 14, yPos);
  
  // Employee filter info
  if (employeeFilter !== 'all' && employeeName) {
    yPos += 5;
    doc.text(`Employee: ${employeeName}`, 14, yPos);
  }
  
  // Generation date - compact
  const now = new Date();
  const dateText = `Generated: ${now.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })}`;
  yPos += 5;
  doc.setFontSize(9);
  doc.text(dateText, 14, yPos);
  
  // Prepare table data
  const tableData = employeeDeductions.map(emp => [
    `${emp.employee.firstName} ${emp.employee.lastName}`,
    formatCurrency(emp.sss),
    formatCurrency(emp.philhealth),
    formatCurrency(emp.loan1),
    formatCurrency(emp.loan2),
    formatCurrency(emp.cashAdvance),
  ]);
  
  // Add totals row
  const totalsRow = [
    'TOTAL',
    formatCurrency(totals.sss),
    formatCurrency(totals.philhealth),
    formatCurrency(totals.loan1),
    formatCurrency(totals.loan2),
    formatCurrency(totals.cashAdvance),
  ];
  
  // Calculate startY based on content
  const startY = employeeFilter !== 'all' && employeeName ? 35 : 30;
  
  // Generate table with optimized settings for letter size
  autoTable(doc, {
    startY: startY,
    head: [['Employee', 'SSS', 'Philhealth', 'Loan1', 'Loan2', 'Cash Advance']],
    body: tableData,
    foot: [totalsRow],
    theme: 'striped',
    headStyles: {
      fillColor: [75, 85, 99], // slate-600
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    footStyles: {
      fillColor: [75, 85, 99], // slate-600
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 50, halign: 'left' }, // Employee name
      1: { cellWidth: 25, halign: 'right' }, // SSS
      2: { cellWidth: 25, halign: 'right' }, // Philhealth
      3: { cellWidth: 25, halign: 'right' }, // Loan1
      4: { cellWidth: 25, halign: 'right' }, // Loan2
      5: { cellWidth: 30, halign: 'right' }, // Cash Advance
    },
    margin: { top: startY, left: 14, right: 14, bottom: 10 },
    pageBreak: 'avoid',
    tableWidth: 'auto',
  });
  
  // Generate filename
  const monthName = getMonthName(month).toLowerCase();
  const filename = `payroll-deductions-report-${monthName}-${year}.pdf`;
  
  // Save PDF
  doc.save(filename);
}
