import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'low' | 'medium' | 'high' | 'urgent' | 'todo' | 'progress' | 'done';
}

function Badge({ className, variant = 'low', ...props }: BadgeProps) {
  const baseStyles = "inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em]";
  
  const variants = {
    low: "bg-priority-low/12 text-priority-low",
    medium: "bg-priority-medium/12 text-priority-medium",
    high: "bg-priority-high/12 text-priority-high",
    urgent: "bg-priority-urgent/12 text-priority-urgent",
    todo: "bg-status-todo/12 text-status-todo",
    progress: "bg-status-progress/12 text-status-progress",
    done: "bg-status-done/12 text-status-done",
  };

  return (
    <div className={cn(baseStyles, variants[variant], className)} {...props} />
  )
}

export { Badge }
