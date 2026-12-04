/**
 * EarthTrace signature: every figure says where it came from.
 * Filled dot = from an observation feed. Hollow dot = reference or estimated value.
 */
interface ObsDotProps {
  observed: boolean;
  label?: string;
  className?: string;
}

export default function ObsDot({ observed, label, className = '' }: ObsDotProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[11px] text-[#7A8296] ${className}`}
      title={observed ? 'From an observation feed' : 'Reference or estimated value, not observed'}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${observed ? 'bg-[#A6B7D4]' : 'border border-[#7A8296]'}`}
      />
      {label}
    </span>
  );
}
