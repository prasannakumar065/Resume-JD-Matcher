import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getScoreColorClass(score: number): string {
  if (score > 75) return 'text-success';
  if (score >= 50) return 'text-warning';
  return 'text-destructive';
}
