import { ArrowLeft } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Logo from '../components/ui/Logo.jsx';

export default function AuthPlaceholderPage({ mode = 'login' }) {
  const isLogin = mode === 'login';

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F5] text-[#000000]">
      <header className="border-b border-[#E5E5E5] bg-[#FFFFFF]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />
          <Button variant="ghost" size="sm" to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-8">
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-neutral-500">
            {isLogin ? 'Account Access' : 'Create Account'}
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#000000]">
            {isLogin ? 'Login to JobShield AI' : 'Get Started with JobShield AI'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-600">
            Authentication forms and backend sign-in workflows are scheduled for the next
            implementation phase. This route is ready for integration.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E5E5E5] pt-6">
            <Button variant="primary" to="/" className="w-full">
              Return to Landing Page
            </Button>
            <Button
              variant="secondary"
              to={isLogin ? '/register' : '/login'}
              className="w-full"
            >
              {isLogin ? 'Go to Get Started' : 'Go to Login'}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
