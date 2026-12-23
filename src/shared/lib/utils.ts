import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges class names and resolves Tailwind conflicts
 */
export function cn(...classValues: ClassValue[]) {
  return twMerge(clsx(classValues))
}
