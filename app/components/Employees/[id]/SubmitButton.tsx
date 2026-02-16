'use client';

import { useFormStatus } from 'react-dom';

export default function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`bg-primary hover:bg-primary/80 text-primary-foreground px-4 py-2 rounded-lg transition-colors duration-200 mt-4 ${
        pending ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {pending ? 'Updating...' : 'Update Employee'}
    </button>
  );
}
