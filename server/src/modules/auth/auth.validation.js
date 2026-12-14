
import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),

  email: z
    .string()
    .trim()
    .email("Please provide a valid email")
    .max(254, "Email is too long")
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password is too long"),

  role: z
    .enum(["buyer", "owner"])
    .default("buyer"),
});


export const loginSchema = z.object({
    email: z
      .string()
      .trim()
      .email("Please enter a valid email")
      .max(254, "Email is too long")
      .transform((value) => value.toLowerCase()),
  
    password: z
      .string()
      .min(8, "Password is required")
      .max(72, "Password is too long"),
  });