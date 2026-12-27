import { Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ compact = false }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 text-[#000000]"
      aria-label="JobShield AI Home"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#000000] text-[#FFFFFF]">
        <Shield className="h-4 w-4" strokeWidth={2} />
      </span>
      <span className={compact ? 'text-sm font-semibold tracking-tight' : 'text-[15px] font-semibold tracking-tight'}>
        JobShield
        <span className="ml-1 font-normal text-neutral-500">AI</span>
      </span>
    </Link>
  );
}
