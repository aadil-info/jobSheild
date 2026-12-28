import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/features/auth/AuthLayout.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage, getApiFieldErrors } from '../services/apiClient.js';
import { loginSchema } from '../utils/authValidation.js';

function getSafeRedirectPath(from) {
  if (!from) return '/dashboard';

  if (typeof from === 'string') {
    if (
      from.startsWith('/') &&
      !from.startsWith('//') &&
      from !== '/login' &&
      from !== '/register'
    ) {
      return from;
    }
    return '/dashboard';
  }

  if (
    typeof from.pathname === 'string' &&
    from.pathname.startsWith('/') &&
    !from.pathname.startsWith('//') &&
    from.pathname !== '/login' &&
    from.pathname !== '/register'
  ) {
    return `${from.pathname}${from.search || ''}${from.hash || ''}`;
  }

  return '/dashboard';
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [routeMessageDismissed, setRouteMessageDismissed] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const redirectPath = getSafeRedirectPath(location.state?.from);
  const routeMessage =
    typeof location.state?.message === 'string' ? location.state.message : '';
  const displayedSuccess =
    successMessage || (!routeMessageDismissed ? routeMessage : '');

  async function onSubmit(values) {
    setRouteMessageDismissed(true);
    setServerError('');
    setSuccessMessage('');

    try {
      await login(values);
      setSuccessMessage('Signed in successfully. Redirecting...');
      navigate(redirectPath, { replace: true });
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      if (fieldErrors) {
        Object.entries(fieldErrors).forEach(([field, message]) => {
          setError(field, { type: 'server', message });
        });
      }
      setServerError(getApiErrorMessage(error, 'Invalid email or password.'));
    }
  }

  return (
    <AuthLayout
      eyebrow="Sign In"
      title="Welcome back"
      subtitle="Log in to your JobShield AI account to access your workspace."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-[#000000] underline underline-offset-4">
            Create one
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

        {displayedSuccess && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-md border border-[#E5E5E5] bg-[#F5F5F5] px-3.5 py-3 text-xs leading-relaxed text-[#000000]"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{displayedSuccess}</span>
          </div>
        )}

        <FormField
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email"
          error={errors.email?.message}
          registration={register('email')}
        />

        <FormField
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          registration={register('password')}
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
              Signing in...
            </>
          ) : (
            'Login'
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
