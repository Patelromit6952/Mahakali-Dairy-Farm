export interface BusinessConfig {
  brandName: string;
  shortName: string;
  tagline: string;
  location: string;
  /**
   * International format without "+" or spaces (e.g. "919876543210").
   * Replace placeholder before going live.
   */
  whatsappNumber: string;
  currency: 'INR';
  currencySymbol: string;
}

export const business: BusinessConfig = {
  brandName: 'Mahakali Dairy',
  shortName: 'Mahakali Dairy',
  tagline: 'Traditional Indian Heritage Dairy',
  location: 'Patan, Gujarat',
  whatsappNumber: '+918780060027',
  currency: 'INR',
  currencySymbol: '₹',
};
