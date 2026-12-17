// সব API-র ইনপুট যাচাইয়ের নিয়ম (Zod schema) এক জায়গায় রাখা হলো।
// route.ts ফাইলে HTTP method ছাড়া অন্য কিছু export করলে Next.js বিল্ডে আপত্তি করে,
// তাই schema-গুলো এই আলাদা ফাইলে।

import { z } from "zod";

// নতুন খাবার / খাবার এডিট
export const menuItemSchema = z.object({
  name: z.string().trim().min(2, "খাবারের নাম কমপক্ষে ২ অক্ষরের হতে হবে"),
  description: z.string().trim().optional(),
  price: z.coerce.number().positive("দাম শূন্যের বেশি হতে হবে"),
  imageUrl: z
    .string()
    .trim()
    .url("ছবির ঠিকানা সঠিক URL হতে হবে")
    .optional()
    .or(z.literal("")),
  categoryId: z.string().min(1, "ক্যাটাগরি বেছে নিন"),
  available: z.boolean().optional(),
});

// অর্ডার দেওয়া: শুধু কোন খাবার কত পিস — দাম সার্ভারে ডাটাবেস থেকে হিসাব হবে
export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.coerce
          .number()
          .int("পিস পূর্ণ সংখ্যা হতে হবে")
          .min(1, "কমপক্ষে ১ পিস")
          .max(50, "একবারে ৫০ পিসের বেশি নয়"),
      })
    )
    .min(1, "কার্ট খালি — আগে খাবার যোগ করুন"),
});

// অর্ডারের স্ট্যাটাস বদলানো
export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "PREPARING", "DELIVERED"], {
    message: "স্ট্যাটাস সঠিক নয়",
  }),
});

// টেবিল বুকিং: আজ বা ভবিষ্যতের তারিখ, সময় "HH:MM", জনসংখ্যা ১–২০
export const createBookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "সঠিক তারিখ বেছে নিন"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "সঠিক সময় বেছে নিন"),
  guests: z.coerce
    .number()
    .int("জনসংখ্যা পূর্ণ সংখ্যা হতে হবে")
    .min(1, "কমপক্ষে ১ জন")
    .max(20, "একবারে সর্বোচ্চ ২০ জন"),
});

// বুকিংয়ের স্ট্যাটাস বদলানো
export const updateBookingStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"], {
    message: "স্ট্যাটাস সঠিক নয়",
  }),
});
