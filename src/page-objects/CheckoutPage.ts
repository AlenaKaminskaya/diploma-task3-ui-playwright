// src/page-objects/CheckoutPage.ts
import type { Locator, Page } from '@playwright/test';
import type { BillingAddressData, GuestCheckoutData, PaymentMethodValue } from '../types/checkout';
import type { ProductPage } from './ProductPage';

export class CheckoutPage {
  readonly page: Page;

  readonly wizardIndicator: Locator;
  readonly wizardSteps: Locator;

  // Step 1 — Cart
  readonly cartTable: Locator;
  readonly cartRows: Locator;
  readonly cartItemNameCells: Locator;
  readonly removeItemButtons: Locator;
  readonly proceedToCheckoutFromCartBtn: Locator;
  readonly cartEmptyText: Locator;

  // Step 2 — Guest
  readonly guestTab: Locator;
  readonly guestEmail: Locator;
  readonly guestFirstName: Locator;
  readonly guestLastName: Locator;
  readonly guestSubmit: Locator;
  readonly continuingAsGuestText: Locator;
  readonly proceedToCheckoutFromGuestBtn: Locator;

  // Step 3 — Billing Address
  readonly billingStreet: Locator;
  readonly billingCity: Locator;
  readonly billingState: Locator;
  readonly billingCountry: Locator;
  readonly billingPostcode: Locator;
  readonly proceedToPaymentBtn: Locator;

  // Step 4 — Payment
  readonly paymentTitle: Locator;
  readonly paymentMethodSelect: Locator;
  readonly paymentConfirmBtn: Locator;
  readonly paymentSuccessAlert: Locator;
  readonly orderConfirmationBox: Locator;

  constructor(page: Page) {
    this.page = page;

    // Wizard
    this.wizardIndicator = page.locator('ul.steps-4.steps-indicator');
    this.wizardSteps = this.wizardIndicator.locator('li');

    // Step 1 — Cart
    this.cartTable = page.locator('app-cart table');
    this.cartRows = this.cartTable.locator('tbody tr');
    this.cartItemNameCells = this.cartRows.locator('td').first();
    this.removeItemButtons = this.cartRows.locator('a.btn.btn-danger');
    this.cartEmptyText = page.locator('app-cart p');
    this.proceedToCheckoutFromCartBtn = page.locator('button[data-test="proceed-1"]');

    // Step 2 — Guest
    this.guestTab = page.locator('a.nav-link', { hasText: 'Continue as Guest' });
    this.guestEmail = page.locator('#guest-email');
    this.guestFirstName = page.locator('#guest-first-name');
    this.guestLastName = page.locator('#guest-last-name');
    this.guestSubmit = page.locator('input[data-test="guest-submit"]');
    this.continuingAsGuestText = page.getByText('Continuing as guest:');
    this.proceedToCheckoutFromGuestBtn = page.locator('button[data-test="proceed-2-guest"]');

    // Step 3 — Billing Address
    this.billingStreet = page.locator('input[data-test="street"]');
    this.billingCity = page.locator('input[data-test="city"]');
    this.billingState = page.locator('input[data-test="state"]');
    this.billingCountry = page.locator('input[data-test="country"]');
    this.billingPostcode = page.locator('input[data-test="postal_code"]');
    this.proceedToPaymentBtn = page.locator('button[data-test="proceed-3"]');

    // Step 4 — Payment
    this.paymentTitle = page.getByRole('heading', { name: 'Payment' });
    this.paymentMethodSelect = page.locator('select[data-test="payment-method"]');
    this.paymentConfirmBtn = page.locator('button[data-test="finish"]');
    this.paymentSuccessAlert = page.locator('div.alert.alert-success.ng-star-inserted');
    this.orderConfirmationBox = page.locator('#order-confirmation');
  }

  // ---------- Wizard helpers ----------
  async waitForWizardStep(step: 1 | 2 | 3 | 4, timeout = 20_000): Promise<void> {
    await this.wizardIndicator.waitFor({ state: 'visible', timeout });

    await this.page.waitForFunction(
      (s) => {
        const items = document.querySelectorAll('ul.steps-4.steps-indicator li');
        return items.length >= s && items[s - 1].classList.contains('current');
      },
      step,
      { timeout },
    );
  }

  async getCurrentWizardStepIndex(): Promise<number> {
    await this.wizardIndicator.waitFor({ state: 'visible' });
    const index = await this.wizardSteps.evaluateAll((els) =>
      els.findIndex((el) => el.classList.contains('current')),
    );
    return index + 1;
  }

  // ---------- Step 1 ----------
  async waitForCartStepLoaded(timeout = 20_000): Promise<void> {
    await this.waitForWizardStep(1, timeout);
    await this.cartTable.waitFor({ state: 'visible', timeout });
  }

  async getCartItemNames(): Promise<string[]> {
    const raw = await this.cartItemNameCells.allTextContents();
    return raw.map((t) => t.trim()).filter(Boolean);
  }

  async removeFirstCartItem(): Promise<void> {
    await this.removeItemButtons.first().click();
  }

  async clickProceedToCheckoutFromCart(): Promise<void> {
    await this.proceedToCheckoutFromCartBtn.click();
  }

  async waitForSignInStepLoaded(timeout = 20_000): Promise<void> {
    await this.waitForWizardStep(2, timeout);
    await this.guestTab.waitFor({ state: 'visible', timeout });
  }

  // ---------- Step 2 ----------
  async continueAsGuest(data: GuestCheckoutData): Promise<void> {
    await this.guestTab.click();
    await this.guestEmail.fill(data.email);
    await this.guestFirstName.fill(data.firstName);
    await this.guestLastName.fill(data.lastName);
    await this.guestSubmit.click();
    await this.continuingAsGuestText.waitFor({ state: 'visible' });
  }

  async clickProceedToCheckoutFromGuest(): Promise<void> {
    await this.proceedToCheckoutFromGuestBtn.click();
  }

  async waitForBillingAddressStepLoaded(timeout = 20_000): Promise<void> {
    await this.waitForWizardStep(3, timeout);
    await this.billingStreet.waitFor({ state: 'visible', timeout });
  }

  // ---------- Step 3 ----------
  async fillBillingAddress(data: BillingAddressData): Promise<void> {
    await this.billingStreet.fill(data.street);
    await this.billingCity.fill(data.city);
    await this.billingState.fill(data.state);
    await this.billingCountry.fill(data.country);
    await this.billingPostcode.fill(String(data.postcode));
  }

  async clickProceedToPayment(): Promise<void> {
    await this.proceedToPaymentBtn.click();
  }

  // ---------- Step 4 ----------
  async waitForPaymentStepLoaded(timeout = 20_000): Promise<void> {
    await this.waitForWizardStep(4, timeout);
    await this.paymentMethodSelect.waitFor({ state: 'visible', timeout });
    await this.paymentConfirmBtn.waitFor({ state: 'visible', timeout });
  }

  async selectPaymentMethod(value: PaymentMethodValue): Promise<void> {
    await this.paymentMethodSelect.selectOption(value);
  }

  async clickConfirmPayment(): Promise<void> {
    await this.paymentConfirmBtn.click();
  }

  async waitForPaymentSuccessMessage(timeout = 20_000): Promise<void> {
    await this.paymentSuccessAlert.waitFor({ state: 'visible', timeout });
  }

  async waitForOrderConfirmation(timeout = 20_000): Promise<void> {
    await this.orderConfirmationBox.waitFor({ state: 'visible', timeout });
  }

  async getOrderConfirmationText(): Promise<string> {
    return (await this.orderConfirmationBox.innerText()).trim();
  }

  // ---------- Helper: reach step 4 ----------
  async goToPaymentStepAsGuest(
    productPage: ProductPage,
    guest: GuestCheckoutData,
    billing: BillingAddressData,
  ): Promise<void> {
    await productPage.openFromHome(0);
    await productPage.clickAddToCart();
    await productPage.header.openCart();

    await this.waitForCartStepLoaded();
    await this.clickProceedToCheckoutFromCart();

    await this.waitForSignInStepLoaded();
    await this.continueAsGuest(guest);

    await this.clickProceedToCheckoutFromGuest();
    await this.waitForBillingAddressStepLoaded();

    await this.fillBillingAddress(billing);
    await this.clickProceedToPayment();

    await this.waitForPaymentStepLoaded();
  }
}
