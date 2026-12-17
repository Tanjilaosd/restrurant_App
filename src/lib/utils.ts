// ছোট ছোট সহায়ক ফাংশন — পুরো অ্যাপে বারবার দরকার হয়।

// টাকা বাংলা ফরম্যাটে দেখানোর ফাংশন: 250 -> "৳250.00"
// নোট: Prisma থেকে Decimal আসে, সেটাকে Number করে নিই।
export function formatTaka(amount: number | string) {
  return `৳${Number(amount).toFixed(2)}`;
}

// তারিখ বাংলায় দেখানোর ফাংশন (শুধু তারিখ, সময় ছাড়া): 2026-12-25 -> "২৫ ডিসেম্বর, ২০২৬"
export function formatDate(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC", // ডাটাবেসে Date শুধু তারিখ হিসেবে থাকে, তাই UTC-তে দেখাই
  });
}

// তারিখ-সময় বাংলায় দেখানোর ফাংশন: "২৫ ডিসেম্বর, ২০২৬, ৭:৩০ অপরাহ্ন"
export function formatDateTime(date: Date | string) {
  const d = new Date(date);
  return d.toLocaleString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// অর্ডার স্ট্যাটাসের বাংলা নাম ও রঙের ক্লাস
export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "অপেক্ষমাণ",
  PREPARING: "তৈরি হচ্ছে",
  DELIVERED: "ডেলিভারি হয়েছে",
};

export const ORDER_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-900/60 text-yellow-300",
  PREPARING: "bg-blue-900/60 text-blue-300",
  DELIVERED: "bg-green-900/60 text-green-300",
};

// বুকিং স্ট্যাটাসের বাংলা নাম ও রঙের ক্লাস
export const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING: "অপেক্ষমাণ",
  CONFIRMED: "নিশ্চিত",
  CANCELLED: "বাতিল",
};

export const BOOKING_STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-900/60 text-yellow-300",
  CONFIRMED: "bg-green-900/60 text-green-300",
  CANCELLED: "bg-red-900/60 text-red-300",
};

// "YYYY-MM-DD" ফরম্যাটের তারিখ (date ইনপুটের জন্য)
export function toDateInputValue(date: Date | string) {
  return new Date(date).toISOString().slice(0, 10);
}
