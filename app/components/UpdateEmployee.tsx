'use client';

interface UpdateEmployeeProps {
  employeeId: string;
}

export default function UpdateEmployee({ employeeId }: UpdateEmployeeProps) {
  async function handleSubmit(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    
    // Find the closest form element
    const form = (event.currentTarget as HTMLElement).closest('form');
    if (!form) return;

    const formData = new FormData(form);
    const data = {
      firstName: formData.get('firstName') as string,
      lastName: formData.get('lastName') as string,
      email: formData.get('email') as string,
      position: formData.get('position') as string,
      dailyRate: parseFloat(formData.get('dailyRate') as string),
    };

    try {
      const response = await fetch(`/api/employees/${employeeId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: employeeId,
          ...data
        }),
      });
     

      if (!response.ok) {
        throw new Error('Failed to update employee');
      }

      // Refresh the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error('Error updating employee:', error);
      alert('Failed to update employee');
    }
  }

  return (
    <button 
      type="button"
      onClick={handleSubmit}
      className='bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded'
    >
      Update Employee
    </button>
  )
}

