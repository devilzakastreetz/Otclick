import { useId } from 'react';

export function Logo({ size = 40 }: { size?: number }) {
  const id = `oc-g-${useId().replace(/:/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="Otclick">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${id})`} />
      <circle cx="30" cy="35" r="13" stroke="#fff" strokeWidth="6" fill="none" />
      <circle cx="47" cy="17" r="6" fill="#F472B6" />
    </svg>
  );
}
