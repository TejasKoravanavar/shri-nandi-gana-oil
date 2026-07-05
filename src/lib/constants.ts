export const SITE_NAME = 'Shri Nandi Cold Press Oil';
export const SITE_DESCRIPTION =
  'Pure Traditional Cold Pressed Oils - 100% Natural, Chemical Free, Wooden Gana';
export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const CONTACT = {
  phone: '+919449165397',
  phoneDisplay: '+91 94491 65397',
  email: 'shrinandecoldpressoil@gmail.com',
  whatsapp: '+919449165397',
  address: {
    line1: 'Hombal',
    city: 'Gadag',
    district: 'Gadag',
    state: 'Karnataka',
    pincode: '582204',
    country: 'India',
  },
  fssai: '21222081000457',
  mapUrl: 'https://maps.google.com/maps?q=15.421881,75.638039&z=15&output=embed',
  mapCoordinates: { lat: 15.421881, lng: 75.638039 },
};

export const BUSINESS_HOURS = {
  monday: '8:00 AM - 7:00 PM',
  tuesday: '8:00 AM - 7:00 PM',
  wednesday: '8:00 AM - 7:00 PM',
  thursday: '8:00 AM - 7:00 PM',
  friday: '8:00 AM - 7:00 PM',
  saturday: '8:00 AM - 5:00 PM',
  sunday: 'Closed',
};

export const GST_PERCENTAGE = 5;
export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_CHARGE = 60;
export const REWARD_POINTS_PER_100 = 5;

export const SEED_TYPES = [
  { value: 'groundnut', label: 'Groundnut', labelKn: 'ಕಡಲೆಕಾಯಿ' },
  { value: 'sunflower', label: 'Sunflower', labelKn: 'ಸೂರ್ಯಕಾಂತಿ' },
  { value: 'sesame', label: 'Sesame', labelKn: 'ಎಳ್ಳು' },
  { value: 'mustard', label: 'Mustard', labelKn: 'ಸಾಸಿವೆ' },
  { value: 'coconut', label: 'Coconut', labelKn: 'ತೆಂಗಿನಕಾಯಿ' },
  { value: 'safflower', label: 'Safflower', labelKn: 'ಕುಸುಬೆ' },
  { value: 'flaxseed', label: 'Flaxseed', labelKn: 'ಅಗಸೆ ಬೀಜ' },
  { value: 'castor', label: 'Castor', labelKn: 'ಹರಳೆಣ್ಣೆ ಬೀಜ' },
  { value: 'neem', label: 'Neem', labelKn: 'ಬೇವು' },
];

export const ORDER_STATUSES = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  processing: { label: 'Processing', color: 'bg-indigo-100 text-indigo-800' },
  shipped: { label: 'Shipped', color: 'bg-purple-100 text-purple-800' },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-800' },
} as const;

export const BOOKING_STATUSES = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  approved: { label: 'Approved', color: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
  completed: { label: 'Completed', color: 'bg-blue-100 text-blue-800' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
} as const;

export const PAYMENT_METHODS = {
  razorpay: { label: 'Pay Online (UPI, Card, Net Banking)', icon: 'CreditCard' },
  cod: { label: 'Cash on Delivery', icon: 'Banknote' },
} as const;

export const BLOG_CATEGORIES = [
  { value: 'health', label: 'Health & Wellness' },
  { value: 'cooking', label: 'Cooking Tips' },
  { value: 'traditional-food', label: 'Traditional Food' },
  { value: 'cold-pressed-oils', label: 'Cold Pressed Oils' },
];

export const NAV_LINKS = [
  { href: '/', label: 'Home', labelKn: 'ಮುಖಪುಟ' },
  { href: '/shop', label: 'Shop', labelKn: 'ಅಂಗಡಿ' },
  { href: '/bring-your-own-seeds', label: 'Bring Your Own Grains', labelKn: 'ನಿಮ್ಮ ಬೀಜಗಳನ್ನು ತನ್ನಿ' },
  { href: '/about', label: 'About Us', labelKn: 'ನಮ್ಮ ಬಗ್ಗೆ' },
  { href: '/gallery', label: 'Gallery', labelKn: 'ಗ್ಯಾಲರಿ' },
  { href: '/blog', label: 'Blog', labelKn: 'ಬ್ಲಾಗ್' },
  { href: '/contact', label: 'Contact', labelKn: 'ಸಂಪರ್ಕ' },
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];
