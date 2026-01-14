import type { Payroll, CreatePayrollDto, UpdatePayrollDto, GenerateWeeklyPayrollsDto } from '@/lib/types';

const API_BASE = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const payrollApi = {
  async getAll(): Promise<Payroll[]> {
    const response = await fetch(`${API_BASE}/payroll`);
    return handleResponse<Payroll[]>(response);
  },

  async getById(id: string): Promise<Payroll> {
    const response = await fetch(`${API_BASE}/payroll/${id}`);
    return handleResponse<Payroll>(response);
  },

  async create(data: CreatePayrollDto): Promise<Payroll> {
    const response = await fetch(`${API_BASE}/payroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Payroll>(response);
  },

  async update(id: string, data: UpdatePayrollDto): Promise<Payroll> {
    const response = await fetch(`${API_BASE}/payroll/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Payroll>(response);
  },

  async delete(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/payroll/${id}`, {
      method: 'DELETE',
    });
    await handleResponse(response);
  },

  async generateWeekly(data: GenerateWeeklyPayrollsDto): Promise<void> {
    const response = await fetch(`${API_BASE}/payroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, weekDate: data.weekDate }),
    });
    await handleResponse(response);
  },
};
