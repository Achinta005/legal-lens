import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <div className="w-full">
      <input
        ref={ref}
        className={cn(
          "h-11 w-full rounded-lg border border-white/10 bg-slate-midnight/60 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus-ring transition-colors focus:border-violet-glow/60",
          error && "border-risk-critical/60",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-risk-critical">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";
