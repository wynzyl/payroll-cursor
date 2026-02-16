'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { employeeApi } from '@/lib/api-client/employees';
import type { Employee } from '@/lib/types';
import EmployeeForm from './EmployeeForm';

interface EmployeesClientProps {
  initialEmployees: Employee[];
}

// Helper function to convert string to Camel Case (Title Case)
function toCamelCase(str: string | null | undefined): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function EmployeesClient({ initialEmployees }: EmployeesClientProps) {
  const router = useRouter();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState<Set<string>>(new Set());

  const handleCreate = async (formData: FormData) => {
    setIsCreating(true);
    try {
      const data = {
        firstName: formData.get('firstName') as string,
        lastName: formData.get('lastName') as string,
        email: (formData.get('email') as string) || null,
        position: formData.get('position') as string,
      };

      await employeeApi.create(data);
      setShowCreateForm(false);
      router.refresh(); // Refresh server component data
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to create employee');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id: string, employeeName: string) => {
    if (
      confirm(
        `Are you sure you want to delete ${employeeName}?\n\n` +
        'Note: Employees with payroll records cannot be deleted.'
      )
    ) {
      setIsDeleting(prev => new Set(prev).add(id));
      try {
        await employeeApi.delete(id);
        router.refresh(); // Refresh server component data
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Failed to delete employee');
      } finally {
        setIsDeleting(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Add Employee Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowCreateForm(true)}
          disabled={isCreating}
          className={`bg-primary hover:bg-primary/80 text-primary-foreground px-4 py-2 rounded-lg transition-colors duration-200 ${
            isCreating ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Add Employee
        </button>
      </div>

      {/* Create Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 overflow-y-auto py-8">
          <div className="bg-card border border-border p-6 rounded-xl max-w-2xl w-full mx-4 my-8 shadow-2xl">
            <h3 className="text-xl font-bold text-primary mb-4 pb-2 border-b border-border">
              Add New Employee
            </h3>
            <EmployeeForm
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        </div>
      )}

      {/* Employee Table */}
      <div className="overflow-x-auto px-4">
        <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto px-4">
            <table className="w-full p-4">
              <thead>
                <tr className="bg-background/50 border-b border-border">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Position</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Created</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Updated</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {initialEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="border-b border-border/50 hover:bg-accent/30 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 text-card-foreground font-medium">
                      {employee.firstName} {employee.lastName}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {employee.email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-card-foreground">
                      {toCamelCase(employee.position)}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {employee.createdAt ? new Date(employee.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {employee.updatedAt ? new Date(employee.updatedAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link
                          href={`/components/Employees/${employee.id}`}
                          className="text-primary hover:text-primary/80 underline transition-colors duration-200"
                        >
                          View/Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(employee.id, `${employee.firstName} ${employee.lastName}`)}
                          disabled={isDeleting.has(employee.id)}
                          className={`text-destructive hover:text-destructive/80 underline transition-colors duration-200 ${
                            isDeleting.has(employee.id) ? 'opacity-50 cursor-not-allowed' : ''
                          }`}
                        >
                          {isDeleting.has(employee.id) ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
