/**
 * Flat EarthTrace mark: a globe, one orbit, and the signal trace from the original logo.
 */
interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function BrandMark({ size = 20, className = '' }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="7.25" />
      <path d="M2.5 15.5c2.6 2.1 9.4.9 14.6-2.6 3.3-2.2 5-4.6 4.4-5.9" />
      <path d="M7 12h2.25l1.25-2.5 2 5 1.25-2.5H17" />
    </svg>
  );
}

interface BrandProps {
  compact?: boolean;
  className?: string;
}

/** Mark plus wordmark. compact hides the wordmark. */
export default function Brand({ compact = false, className = '' }: BrandProps) {
  return (
    <span className={`inline-flex items-center gap-2 text-[#F0EBDD] ${className}`}>
      <BrandMark size={22} className="text-[#A6B7D4] shrink-0" />
      {!compact && <span className="text-[15px] font-medium leading-none">EarthTrace</span>}
    </span>
  );
}
