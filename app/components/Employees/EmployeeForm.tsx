'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';

interface EmployeeFormProps {
  onSubmit: (formData: FormData) => Promise<void> | void;
  onCancel: () => void;
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`bg-primary hover:bg-primary/80 text-primary-foreground px-4 py-2 rounded-lg transition-colors duration-200 ${
        pending ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {pending ? 'Creating...' : 'Create Employee'}
    </button>
  );
}

export default function EmployeeForm({ onSubmit, onCancel }: EmployeeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          First Name <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          name="firstName"
          required
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="John"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Last Name <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          name="lastName"
          required
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Doe"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Email <span className="text-muted-foreground text-xs">(optional)</span>
        </label>
        <input
          type="email"
          name="email"
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="john.doe@example.com"
        />
        <p className="text-xs text-muted-foreground">
          Must be unique if provided
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-card-foreground">
          Position <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          name="position"
          required
          className="bg-card border border-input text-foreground rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
          placeholder="Software Engineer"
        />
      </div>

      <div className="flex gap-2 justify-end mt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="bg-muted hover:bg-accent text-foreground px-4 py-2 rounded-lg transition-colors duration-200"
        >
          Cancel
        </button>
        <SubmitButton />
      </div>
    </form>
  );
}
