import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const variantStyles = {
  primary: 'bg-[#000000] text-[#FFFFFF] border border-[#000000] hover:bg-neutral-800',
  secondary: 'bg-[#FFFFFF] text-[#000000] border border-[#E5E5E5] hover:border-[#000000]',
  ghost: 'bg-transparent text-neutral-700 border border-transparent hover:text-[#000000] hover:bg-[#F5F5F5]',
  inverted: 'bg-[#FFFFFF] text-[#000000] border border-[#FFFFFF] hover:bg-neutral-200',
  invertedOutline: 'bg-transparent text-[#FFFFFF] border border-neutral-600 hover:border-[#FFFFFF]',
};

const sizeStyles = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
};

export default function Button({
  ref,
  variant = 'primary',
  size = 'md',
  to,
  href,
  className,
  type = 'button',
  children,
  ...props
}) {
  const classes = twMerge(
    clsx(
      'inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:pointer-events-none disabled:opacity-50',
      variantStyles[variant],
      sizeStyles[size],
      className,
    ),
  );

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a ref={ref} href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button ref={ref} type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
