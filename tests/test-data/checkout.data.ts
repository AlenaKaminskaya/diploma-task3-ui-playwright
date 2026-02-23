import type {
  GuestCheckoutData,
  BillingAddressData,
  PaymentMethodValue,
} from '../../src/types/checkout';

export const guestUser: GuestCheckoutData = {
  email: 'hwbbt@dollicons.com',
  firstName: 'Lena',
  lastName: 'Qweerthjkl',
};

export const billingAddress: BillingAddressData = {
  street: 'Via Roma 1',
  city: 'Torino',
  state: 'TO',
  country: 'Italy',
  postcode: '10100',
};

export const paymentMethods: ReadonlyArray<{ value: PaymentMethodValue; label: string }> = [
  { value: 'bank-transfer', label: 'Bank Transfer' },
  { value: 'cash-on-delivery', label: 'Cash on Delivery' },
  { value: 'credit-card', label: 'Credit Card' },
  { value: 'buy-now-pay-later', label: 'Buy Now Pay Later' },
  { value: 'gift-card', label: 'Gift Card' },
] as const;
