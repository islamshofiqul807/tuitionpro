import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function formatDate(date: string | Date) { return format(new Date(date), "dd MMM yyyy"); }
export function formatDateShort(date: string | Date) { return format(new Date(date), "dd/MM/yyyy"); }
export function formatMonth(month: number, year: number) { return format(new Date(year, month - 1), "MMMM yyyy"); }
export function getInitials(name: string) { return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2); }
export function formatCurrency(amount: number) { return `৳${amount.toLocaleString("en-BD")}`; }
export function getGrade(percentage: number): string {
  if (percentage >= 80) return "A+";
  if (percentage >= 70) return "A";
  if (percentage >= 60) return "A-";
  if (percentage >= 50) return "B";
  if (percentage >= 40) return "C";
  if (percentage >= 33) return "D";
  return "F";
}
export function getGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    "A+": "text-emerald-600", "A": "text-green-600", "A-": "text-lime-600",
    "B": "text-blue-600", "C": "text-amber-600", "D": "text-orange-600", "F": "text-red-600",
  };
  return colors[grade] ?? "text-gray-600";
}
export function truncate(str: string, length: number) { return str.length <= length ? str : str.slice(0, length) + "…"; }
