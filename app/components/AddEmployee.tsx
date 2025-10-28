'use client';

export default function AddEmployee() {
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
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to add employee');
      }

      // Redirect to employees list page after successful addition
      window.location.href = '/Employee';
    } catch (error) {
      console.error('Error adding employee:', error);
      alert('Failed to add employee');
    }
  }

  return (
    <button 
      type="button"
      onClick={handleSubmit}
      className='bg-green-500 hover:bg-green-600 text-white font-medium py-2 px-4 rounded'
    >
      Add Employee
    </button>
  );
}
