export type UserRole =
  | 'customer'
  | 'super_admin'
  | 'admin'
  | 'booking_manager'
  | 'customer_support'
  | 'finance_manager'
  | 'content_manager'
  | 'travel_partner';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  isVerified: boolean;
  isDemoAccount?: boolean;
  savedAddresses?: Array<{
    label: string;
    line1: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
  }>;
  travelPreferences?: {
    seatPreference: string;
    mealPreference: string;
    cabinClass: string;
    currency: string;
    theme: 'light' | 'dark';
  };
}

export interface TripCartItem {
  id: string;
  serviceType: 'flight' | 'hotel' | 'train' | 'bus' | 'cab' | 'package' | 'activity' | 'cruise' | 'insurance' | 'visa';
  serviceRefId: string;
  title: string;
  subtitle?: string;
  supplierName: string;
  travelDate: string;
  returnDate?: string;
  quantity: number;
  unitPrice: number;
  taxes: number;
  imageUrl?: string;
  meta?: Record<string, unknown>;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
