import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/features/auth/AuthLayout.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage, getApiFieldErrors } from '../services/apiClient.js';
import { registerSchema } from '../utils/authValidation.js';

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values) {
    setServerError('');
    setSuccessMessage('');

    try {
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setSuccessMessage('Account created successfully. Please log in.');
      navigate('/login', {
        replace: true,
        state: { message: 'Account created successfully. Please log in.' },
      });
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      }
      setServerError(getApiErrorMessage(error, 'Could not create your account.'));
    }
  }

  return (
    <AuthLayout
      eyebrow="Create Account"
      title="Get started with JobShield AI"
      subtitle="Create your free account to protect your job search and track applications."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-[#000000] underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-md border border-[#000000] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{serverError}</span>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{successMessage}</span>
          </div>
        )}

        <FormField
          id="register-name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          error={errors.name?.message}
          registration={register('name')}
        />

        <FormField
          id="register-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          registration={register('email')}
        />

        <FormField
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          hint="At least 8 characters with uppercase, lowercase, and a number."
          error={errors.password?.message}
          registration={register('password')}
        />

        <FormField
          id="register-confirm-password"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          error={errors.confirmPassword?.message}
          registration={register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="mt-2 w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            'Create Account'
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
