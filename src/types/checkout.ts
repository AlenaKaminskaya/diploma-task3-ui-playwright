export type GuestCheckoutData = {
  email: string;
  firstName: string;
  lastName: string;
};

export type BillingAddressData = {
  street: string;
  city: string;
  state: string;
  country: string;
  postcode: string;
};

export type PaymentMethodValue =
  | 'bank-transfer'
  | 'cash-on-delivery'
  | 'credit-card'
  | 'buy-now-pay-later'
  | 'gift-card';
