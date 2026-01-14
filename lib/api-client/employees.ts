import type { Employee, UpdateEmployeeDto } from '@/lib/types';

const API_BASE = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const employeeApi = {
  async getAll(): Promise<Employee[]> {
    const response = await fetch(`${API_BASE}/employees`);
    return handleResponse<Employee[]>(response);
  },

  async getById(id: string): Promise<Employee> {
    const response = await fetch(`${API_BASE}/employees/${id}`);
    return handleResponse<Employee>(response);
  },

  async update(id: string, data: UpdateEmployeeDto): Promise<Employee> {
    const response = await fetch(`${API_BASE}/employees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Employee>(response);
  },
};
