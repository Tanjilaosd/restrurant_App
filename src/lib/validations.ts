// Validation rules (Zod schemas) for all API inputs, kept in one place.
// Next.js build complains if a route.ts exports anything besides HTTP methods,
// so the schemas live in this separate file.

import { z } from "zod";

// New menu item / edit menu item
export const menuItemSchema = z.object({
  name: z.string().trim().min(2, "Item name must be at least 2 characters"),
  description: z.string().trim().optional(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  imageUrl: z
    .string()
    .trim()
    .url("Image link must be a valid URL")
    .optional()
    .or(z.literal("")),
  categoryId: z.string().min(1, "Please choose a category"),
  available: z.boolean().optional(),
});

// Placing an order: only item ids and quantities — the server calculates prices from the DB
export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.coerce
          .number()
          .int("Quantity must be a whole number")
          .min(1, "At least 1 item")
          .max(50, "Maximum 50 pieces per item"),
      })
    )
    .min(1, "Your cart is empty — add some food first"),
});

// Change an order's status
export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "PREPARING", "DELIVERED"], {
    message: "Invalid status",
  }),
});

// Table booking: today or a future date, time "HH:MM", 1–20 guests
export const createBookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Please pick a valid time"),
  guests: z.coerce
    .number()
    .int("Number of guests must be a whole number")
    .min(1, "At least 1 guest")
    .max(20, "Maximum 20 guests per booking"),
});

// Change a booking's status
export const updateBookingStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"], {
    message: "Invalid status",
  }),
});
