'use client';
import { ArrowRight } from 'lucide-react';

export function FlowButton({
  text = "Continue",
  onClick,
  disabled = false
}: {
  text?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group relative flex items-center gap-1 overflow-hidden border-[1.5px] border-[#4a4e69]/40 bg-transparent px-6 py-2.5 text-sm font-normal text-[#4a4e69] cursor-pointer transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-transparent hover:text-[#f2e9e4] active:scale-[0.95] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:text-[#4a4e69] disabled:hover:border-[#4a4e69]/40"
      style={{ fontFamily: "'Sk-Modernist', sans-serif" }}
    >
      {/* Left arrow (arr-2) */}
      <ArrowRight
        className="absolute w-4 h-4 left-[-25%] stroke-[#4a4e69] fill-none z-[9] group-hover:left-1 group-hover:stroke-[#f2e9e4] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-disabled:group-hover:stroke-[#4a4e69]"
      />

      {/* Text */}
      <span className="relative z-[1] -translate-x-3 group-hover:translate-x-3 transition-all duration-[800ms] ease-out lowercase tracking-wide group-disabled:group-hover:translate-x-[-12px]">
        {text}
      </span>

      {/* Square */}
      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-[#4a4e69] opacity-0 group-hover:w-[220px] group-hover:h-[220px] group-hover:opacity-100 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-disabled:group-hover:opacity-0"></span>

      {/* Right arrow (arr-1) */}
      <ArrowRight
        className="absolute w-4 h-4 right-4 stroke-[#4a4e69] fill-none z-[9] group-hover:right-[-25%] group-hover:stroke-[#f2e9e4] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-disabled:group-hover:stroke-[#4a4e69]"
      />
    </button>
  );
}
