import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .regex(/[A-Z]/, "Include at least one uppercase letter")
  .regex(/[0-9]/, "Include at least one number");

export const signupDtoSchema = z
  .object({
    name: z.string().trim().min(2, "Name must contain at least 2 characters"),
    email: z.string().trim().email("Enter a valid email").toLowerCase(),
    role: z.string().optional(),
    password: passwordSchema,
  })
  .strict();

export const loginDtoSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email").toLowerCase(),
    password: z.string().min(1, "Password is required"),
  })
  .strict();

export type SignupDto = z.infer<typeof signupDtoSchema>;
export type LoginDto = z.infer<typeof loginDtoSchema>;
