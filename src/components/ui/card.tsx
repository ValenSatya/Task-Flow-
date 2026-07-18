import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-lg border border-ink-150 bg-ink-0 text-ink-900 transition-shadow hover:shadow-[0_2px_8px_rgba(13,13,15,0.08)]", className)}
      {...props}
    />
  )
)
Card.displayName = "Card"

export { Card }
