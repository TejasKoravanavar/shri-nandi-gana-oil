export interface Profile {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: 'customer' | 'admin';
  referral_code: string | null;
  referred_by: string | null;
  reward_points: number;
  language: 'en' | 'kn';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  name_kn: string | null;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  name_kn: string | null;
  slug: string;
  description: string | null;
  description_kn: string | null;
  short_description: string | null;
  benefits: string[];
  benefits_kn: string[];
  ingredients: string | null;
  ingredients_kn: string | null;
  nutrition_facts: Record<string, unknown>;
  sku: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  avg_rating: number;
  review_count: number;
  total_sold: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  price: number;
  mrp: number;
  stock: number;
  sku: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface ProductFaq {
  id: string;
  product_id: string;
  question: string;
  question_kn: string | null;
  answer: string;
  answer_kn: string | null;
  sort_order: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  payment_method: 'razorpay' | 'cod';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  subtotal: number;
  gst_amount: number;
  shipping_amount: number;
  discount_amount: number;
  total_amount: number;
  coupon_code: string | null;
  shipping_address: Record<string, string>;
  billing_address: Record<string, string> | null;
  tracking_number: string | null;
  tracking_url: string | null;
  estimated_delivery: string | null;
  delivered_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id: string;
  product_name: string;
  variant_size: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_number: string;
  user_id: string | null;
  full_name: string;
  phone: string;
  email: string | null;
  booking_date: string;
  booking_time: string;
  seed_type: string;
  quantity_kg: number;
  address: string | null;
  message: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
  profile?: Profile;
}

export interface Coupon {
  id: string;
  code: string;
  description: string | null;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_order_amount: number;
  max_discount_amount: number | null;
  usage_limit: number | null;
  used_count: number;
  is_active: boolean;
  valid_from: string;
  valid_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface Blog {
  id: string;
  title: string;
  title_kn: string | null;
  slug: string;
  excerpt: string | null;
  excerpt_kn: string | null;
  content: string;
  content_kn: string | null;
  cover_image: string | null;
  category: string;
  tags: string[];
  author_id: string | null;
  is_published: boolean;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption: string | null;
  caption_kn: string | null;
  category: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface RewardPointsHistory {
  id: string;
  user_id: string;
  points: number;
  type: 'earned' | 'redeemed' | 'expired' | 'referral';
  description: string | null;
  order_id: string | null;
  created_at: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: unknown;
  updated_at: string;
}

export interface CartItem {
  product_id: string;
  variant_id: string;
  product_name: string;
  product_slug: string;
  variant_size: string;
  price: number;
  mrp: number;
  quantity: number;
  image_url: string;
}

export interface ProductWithDetails extends Product {
  variants: ProductVariant[];
  images: ProductImage[];
  faqs: ProductFaq[];
  category: Category | null;
  reviews?: Review[];
}
