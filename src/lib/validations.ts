import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit phone number').optional().or(z.literal('')),
});

export const phoneLoginSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit phone number'),
});

export const otpSchema = z.object({
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const addressSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid phone number'),
  addressLine1: z.string().min(5, 'Address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Please enter a valid 6-digit pincode'),
});

export const bookingSchema = z.object({
  fullName: z.string().min(2, 'Name is required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  bookingDate: z.string().min(1, 'Please select a date'),
  bookingTime: z.string().min(1, 'Please select a time'),
  seedType: z.string().min(1, 'Please select a seed type'),
  quantityKg: z.number().min(1, 'Minimum 1 kg required').max(500, 'Maximum 500 kg'),
  address: z.string().optional(),
  message: z.string().optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(10, 'Review must be at least 10 characters'),
});

export const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

export const couponSchema = z.object({
  code: z.string().min(3, 'Coupon code is required'),
  description: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().min(1, 'Discount value must be at least 1'),
  minOrderAmount: z.number().min(0).optional(),
  maxDiscountAmount: z.number().optional(),
  usageLimit: z.number().optional(),
  validFrom: z.string(),
  validUntil: z.string().optional(),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  nameKn: z.string().optional(),
  slug: z.string().min(2, 'Slug is required'),
  categoryId: z.string().uuid('Category is required'),
  description: z.string().min(10, 'Description is required'),
  descriptionKn: z.string().optional(),
  shortDescription: z.string().optional(),
  benefits: z.array(z.string()).optional(),
  benefitsKn: z.array(z.string()).optional(),
  ingredients: z.string().optional(),
  ingredientsKn: z.string().optional(),
  nutritionFacts: z.record(z.string(), z.unknown()).optional(),
  sku: z.string().optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

export const blogSchema = z.object({
  title: z.string().min(5, 'Title is required'),
  titleKn: z.string().optional(),
  slug: z.string().min(2, 'Slug is required'),
  excerpt: z.string().optional(),
  excerptKn: z.string().optional(),
  content: z.string().min(50, 'Content must be at least 50 characters'),
  contentKn: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  tags: z.array(z.string()).optional(),
  isPublished: z.boolean().default(false),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type PhoneLoginFormData = z.infer<typeof phoneLoginSchema>;
export type OtpFormData = z.infer<typeof otpSchema>;
export type AddressFormData = z.infer<typeof addressSchema>;
export type BookingFormData = z.infer<typeof bookingSchema>;
export type ContactFormData = z.infer<typeof contactSchema>;
export type ReviewFormData = z.infer<typeof reviewSchema>;
export type NewsletterFormData = z.infer<typeof newsletterSchema>;
export type CouponFormData = z.infer<typeof couponSchema>;
export type ProductFormData = z.infer<typeof productSchema>;
export type BlogFormData = z.infer<typeof blogSchema>;
