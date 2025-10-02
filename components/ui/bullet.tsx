import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const bulletVariants = cva("inline-block rounded-full", {
  variants: {
    variant: {
      default: "bg-muted-foreground",
      success: "bg-green-500",
      warning: "bg-yellow-500",
      danger: "bg-red-500",
      info: "bg-blue-500",
    },
    size: {
      sm: "h-2 w-2",
      md: "h-3 w-3",
      lg: "h-4 w-4",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
})

export interface BulletProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof bulletVariants> {}

const Bullet = React.forwardRef<HTMLSpanElement, BulletProps>(({ className, variant, size, ...props }, ref) => {
  return <span ref={ref} className={cn(bulletVariants({ variant, size }), className)} {...props} />
})
Bullet.displayName = "Bullet"

export { Bullet, bulletVariants }
