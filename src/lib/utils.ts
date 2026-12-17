// Small helper functions used across the app.

// Format money: 250 -> "৳250.00"
// Note: Prisma returns Decimal, so we convert it to Number first.
export function formatTaka(amount: number | string) {
  return `৳${Number(amount).toFixed(2)}`;
}

// Format a date in English (date only): 2026-12-25 -> "December 25, 2026"
export function formatDate(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC", // the DB stores date only, so display it in UTC
  });
}

// Format date + time in English: "December 25, 2026, 7:30 PM"
export function formatDateTime(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Order status labels and badge colors
export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  PREPARING: "Preparing",
  DELIVERED: "Delivered",
};

export const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-900/60 text-yellow-300",
  PREPARING: "bg-blue-900/60 text-blue-300",
  DELIVERED: "bg-green-900/60 text-green-300",
};

// Booking status labels and badge colors
export const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
};

export const BOOKING_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-900/60 text-yellow-300",
  CONFIRMED: "bg-green-900/60 text-green-300",
  CANCELLED: "bg-red-900/60 text-red-300",
};

// Date string in "YYYY-MM-DD" format (for date inputs)
export function toDateInputValue(date: Date | string) {
  return new Date(date).toISOString().slice(0, 10);
}
