import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'default' | 'sm';
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'default', ...props }, ref) => {
    
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-100 disabled:pointer-events-none disabled:opacity-50";
    
    const variants = {
      primary: "bg-accent-500 text-ink-0 hover:bg-accent-600",
      secondary: "bg-ink-0 text-ink-700 border border-ink-300 hover:bg-ink-100",
      ghost: "bg-transparent text-ink-500 hover:bg-ink-100 hover:text-ink-700",
      destructive: "bg-ink-0 text-[#DC2626] border border-[#DC2626] hover:bg-[#DC2626]/10",
    };

    const sizes = {
      default: "px-4 py-2 text-sm",
      sm: "px-3 py-1.5 text-xs",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
