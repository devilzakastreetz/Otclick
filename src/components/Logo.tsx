/**
 * Знак Otclick: кольцо «O» и курсор-«клик» на ярко-зелёной плашке.
 * tone="mark" — только знак без плашки (для зелёного фона заставки).
 */
export function LogoMark({ color = '#163300', cut = '#9FE870' }: { color?: string; cut?: string }) {
  return (
    <>
      <circle cx="28" cy="29" r="13" stroke={color} strokeWidth="7.5" fill="none" />
      <path d="M33 33 L53 40.5 L45 43.6 L50.2 52 L45.6 54.6 L40.6 46.2 L34.6 51.8 Z" fill={color} stroke={cut} strokeWidth="3.2" strokeLinejoin="round" />
    </>
  );
}

export function Logo({ size = 40, tone = 'tile' }: { size?: number; tone?: 'tile' | 'mark' | 'dark' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label="Otclick" role="img">
      {tone === 'tile' && <rect width="64" height="64" rx="18" fill="#9FE870" />}
      {tone === 'dark' && <rect width="64" height="64" rx="18" fill="#163300" />}
      {tone === 'dark' ? <LogoMark color="#9FE870" cut="#163300" /> : <LogoMark />}
    </svg>
  );
}
