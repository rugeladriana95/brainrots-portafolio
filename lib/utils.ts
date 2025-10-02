import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  if (price >= 1000000) {
    return `${(price / 1000000).toFixed(1)}M`.replace(".0M", "M")
  }
  if (price >= 1000) {
    return `${(price / 1000).toFixed(1)}K`.replace(".0K", "K")
  }
  return price.toFixed(2)
}
