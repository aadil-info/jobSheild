import { useState } from 'react';
import { resolveAvatarUrl } from '../../services/userService.js';

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-20 w-20 text-xl',
  xl: 'h-24 w-24 text-2xl',
};

export default function UserAvatar({ name, avatarUrl, srcOverride, size = 'sm', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolvedSrc = srcOverride || resolveAvatarUrl(avatarUrl);
  const showImage = Boolean(resolvedSrc) && failedSrc !== resolvedSrc;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  if (showImage) {
    return (
      <img
        src={resolvedSrc}
        alt={name ? `${name}'s profile photo` : 'Profile photo'}
        crossOrigin="use-credentials"
        onError={() => setFailedSrc(resolvedSrc)}
        className={`shrink-0 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] object-cover ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#000000] font-mono font-semibold text-[#FFFFFF] ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
