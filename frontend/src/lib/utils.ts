import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Text link: text color with an underline. The accent color stays for actions and the selection.
export const textLink =
  'underline decoration-current/30 underline-offset-4 hover:decoration-current'
