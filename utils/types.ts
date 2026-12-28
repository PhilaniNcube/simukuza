import z from "zod";
import type { UserRole } from "@/lib/permissions";

export const signUpSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  account_type: z.enum(["buyer", "seller", "dealership"]).default("buyer"),
});

export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const newCarSchema = z.object({
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z.coerce
    .number()
    .min(1885)
    .refine((year) => year <= new Date().getFullYear() + 1, {
      message: "Year cannot be more than one year in the future",
    }),
  mileage: z.coerce.number().min(0),
  price: z.coerce.number().min(0),
  description: z.string().min(10, "Description must be at least 10 characters"),
  transmission: z.string().min(1, "Transmission is required"),
  engine_type: z.string().min(1, "Engine type is required"),
  condition: z.string().min(1, "Condition is required"),
  capacity: z.coerce.number().min(0),
});

export type NewCarFormValues = z.infer<typeof newCarSchema>;

export const updateCarSchema = z.object({
  id: z.coerce.number(),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z.coerce
    .number()
    .min(1885)
    .refine((year) => year <= new Date().getFullYear() + 1, {
      message: "Year cannot be more than one year in the future",
    }),
  mileage: z.coerce.number().min(0),
  price: z.coerce.number().min(0),
  description: z.string().min(10, "Description must be at least 10 characters"),
  user_id: z.string().optional(),
  transmission: z.string().min(1, "Transmission is required"),
  engine_type: z.string().min(1, "Engine type is required"),
  condition: z.string().min(1, "Condition is required"),
  capacity: z.coerce.number().min(0),
});

export type UpdateCarFormValues = z.infer<typeof updateCarSchema>;

export const newCarImageSchema = z.object({
  car_id: z.coerce.number(),
  image_url: z.string(),
});

export type NewCarImageFormValues = z.infer<typeof newCarImageSchema>;

export const updateCarImageSchema = z.object({
  id: z.coerce.number(),
  car_id: z.coerce.number(),
  image_url: z.string(),
});

export type UpdateCarImageFormValues = z.infer<typeof updateCarImageSchema>;

export const newCarVideoSchema = z.object({
  car_id: z.coerce.number(),
  video_url: z.string(),
});

export type NewCarVideoFormValues = z.infer<typeof newCarVideoSchema>;

export const updateCarVideoSchema = z.object({
  id: z.coerce.number(),
  car_id: z.coerce.number(),
  video_url: z.string(),
});

export type UpdateCarVideoFormValues = z.infer<typeof updateCarVideoSchema>;

export const newCarFeatureSchema = z.object({
  car_id: z.coerce.number(),
  feature: z.string().min(1, "Feature is required"),
});

export type NewCarFeatureFormValues = z.infer<typeof newCarFeatureSchema>;

export const deleteCarFeatureSchema = z.object({
  id: z.coerce.number(),
});

export type DeleteCarFeatureFormValues = z.infer<typeof deleteCarFeatureSchema>;

export const updateCarFeatureSchema = z.object({
  id: z.coerce.number(),
  car_id: z.coerce.number(),
  feature: z.string().min(1, "Feature is required"),
});

export type UpdateCarFeatureFormValues = z.infer<typeof updateCarFeatureSchema>;

export type SearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
};

export const newDealershipSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  contact_number: z.string().optional(),
  location: z.string().optional(),
});

export type DealershipFormData = z.infer<typeof newDealershipSchema>;

export const updateDealershipSchema = z.object({
  id: z.coerce.number(),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  contact_number: z.string().optional(),
  location: z.string().optional(),
});

export type UpdateDealershipFormData = z.infer<typeof updateDealershipSchema>;

export const staffInviteSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
});

export type StaffInviteFormValues = z.infer<typeof staffInviteSchema>;

export const acceptStaffInviteSchema = z.object({
  token: z.string().min(10, "Invalid invitation token"),
  full_name: z.string().trim().min(2, "Full name is required").optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .optional(),
  confirm_password: z.string().optional(),
});

export type AcceptStaffInviteFormValues = z.infer<
  typeof acceptStaffInviteSchema
>;

export const rejectCarSchema = z.object({
  car_id: z.coerce.number().int().positive(),
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a reason for rejection (at least 5 characters)")
    .max(500, "Reason must be 500 characters or fewer"),
});

export const carMakeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Make name must be at least 2 characters")
    .max(80, "Make name must be 80 characters or fewer"),
});

export const updateUserRoleSchema = z.object({
  user_id: z.string().min(1),
  role: z.enum(["owner", "staff", "dealership", "seller", "buyer"]),
});
