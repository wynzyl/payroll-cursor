// Shared types for frontend and backend
export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  position: string;
  deletedAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface Payroll {
  id: string;
  employeeId: string;
  dailyRate: number;
  daysWorked: number;
  basicPay: number;
  commissionPay: number;
  overtimePay: number;
  grossPay: number;
  cashAdvance: number;
  sss: number;
  philhealth: number;
  loan1: number;
  loan2: number;
  deductions: number;
  netPay: number;
  date: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  employee?: Employee;
}

export interface CreatePayrollDto {
  employeeId: string;
  dailyRate: number;
  daysWorked: number;
  basicPay?: number;
  commissionPay?: number;
  overtimePay?: number;
  grossPay?: number;
  cashAdvance?: number;
  sss?: number;
  philhealth?: number;
  loan1?: number;
  loan2?: number;
  deductions?: number;
  netPay?: number;
  date: string;
}

export interface UpdatePayrollDto extends Partial<CreatePayrollDto> {}

export interface GenerateWeeklyPayrollsDto {
  weekDate: string;
  defaultDailyRate: number;
  defaultDaysWorked: number;
  defaultCommissionPay: number;
  defaultOvertimePay: number;
  defaultCashAdvance: number;
  defaultSss: number;
  defaultPhilhealth: number;
  defaultLoan1: number;
  defaultLoan2: number;
}

export interface CreateEmployeeDto {
  firstName: string;
  lastName: string;
  email?: string | null;
  position: string;
}

export interface UpdateEmployeeDto {
  firstName: string;
  lastName: string;
  email?: string | null;
  position: string;
}
