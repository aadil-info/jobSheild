import { ArrowLeft, Shield } from 'lucide-react';
import Button from '../../ui/Button.jsx';
import Logo from '../../ui/Logo.jsx';

export default function AuthLayout({ eyebrow, title, subtitle, footer, children }) {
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

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <div className="w-full max-w-md">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] p-7 sm:p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#000000] text-[#FFFFFF]">
              <Shield className="h-5 w-5" strokeWidth={2} />
            </div>

            <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#000000]">{title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">{subtitle}</p>

            <div className="mt-6">{children}</div>

            {footer && (
              <div className="mt-6 border-t border-[#E5E5E5] pt-5 text-center text-sm text-neutral-600">
                {footer}
              </div>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-neutral-500">
            Protected with httpOnly cookie sessions. Passwords are hashed before storage.
          </p>
        </div>
      </main>
    </div>
  );
}
