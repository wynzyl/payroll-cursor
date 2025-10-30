'use client';

interface DeleteEmployeeProps {
  employeeId: string;
}

export default function DeleteEmployee({ employeeId }: DeleteEmployeeProps) {
  async function handleDelete(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    
    if (!confirm('Are you sure you want to delete this employee?')) {
      return;
    }

    try {
      const response = await fetch(`/api/Employees/${employeeId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete employee');
      }

      window.location.href = '/Employee';
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('Failed to delete employee');
    }
  }

  return (
    <button 
      type="button"
      onClick={handleDelete}
      className='bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded'
    >
      Delete Employee
    </button>
  )
}


