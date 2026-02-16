'use client';

import { useState } from 'react';

interface DeleteButtonProps {
  employeeName: string;
  deleteAction: () => Promise<void>;
}

export default function DeleteButton({ employeeName, deleteAction }: DeleteButtonProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (
      confirm(
        `Are you sure you want to delete ${employeeName}?\n\n` +
        'Note: Employees with payroll records cannot be deleted.'
      )
    ) {
      setIsDeleting(true);
      try {
        await deleteAction();
      } catch (error: any) {
        alert(error?.message || 'Failed to delete employee');
        setIsDeleting(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className={`bg-destructive hover:bg-destructive/80 text-destructive-foreground px-4 py-2 rounded-lg transition-colors duration-200 ${
        isDeleting ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {isDeleting ? 'Deleting...' : 'Delete Employee'}
    </button>
  );
}
