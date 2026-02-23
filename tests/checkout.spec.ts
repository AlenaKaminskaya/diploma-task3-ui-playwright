// tests/checkout.spec.ts
// tests/checkout.spec.ts
import { test, expect } from '../src/fixtures/ui.fixtures';
import { billingAddress, guestUser, paymentMethods } from './test-data/checkout.data';

test.describe('Checkout flow', () => {
  test.describe.configure({ mode: 'serial' });

  test.describe('Step 1 - CART', () => {
    let addedProductName: string;

    test.beforeEach(async ({ productPage, checkoutPage }) => {
      await productPage.openFromHome(0);
      addedProductName = await productPage.getProductNameText();

      await productPage.clickAddToCart();
      await productPage.header.openCart();

      await checkoutPage.waitForCartStepLoaded();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(1);
    });

    test('Wizard is visible and current step is CART (step 1)', async ({ checkoutPage }) => {
      await expect(checkoutPage.wizardIndicator).toBeVisible();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(1);
    });

    test('Product added to cart is displayed (name only)', async ({ checkoutPage }) => {
      const names = await checkoutPage.getCartItemNames();
      expect(names).toContain(addedProductName);
    });

    test('Can remove product from cart (cart becomes empty)', async ({ checkoutPage }) => {
      await checkoutPage.removeFirstCartItem();
      await expect(checkoutPage.cartEmptyText).toBeVisible();
      await expect(checkoutPage.cartEmptyText).toContainText('The cart is empty');
    });

    test('@smoke Proceed to checkout button works (navigates to step 2)', async ({
      checkoutPage,
    }) => {
      await checkoutPage.clickProceedToCheckoutFromCart();
      await checkoutPage.waitForSignInStepLoaded();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(2);
    });
  });

  test.describe('Step 2 - SIGN IN (Guest)', () => {
    test.describe.configure({ mode: 'serial' });

    test.beforeEach(async ({ productPage, checkoutPage }) => {
      await productPage.openFromHome(0);
      await productPage.clickAddToCart();
      await productPage.header.openCart();

      await checkoutPage.waitForCartStepLoaded();
      await checkoutPage.clickProceedToCheckoutFromCart();

      await checkoutPage.waitForSignInStepLoaded();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(2);
      await expect(checkoutPage.guestTab).toBeVisible();
    });

    test('@smoke Guest checkout: fill email/first/last and submit', async ({ checkoutPage }) => {
      await checkoutPage.continueAsGuest(guestUser);
      await expect(checkoutPage.continuingAsGuestText).toBeVisible();
      await expect(checkoutPage.continuingAsGuestText).toContainText('Continuing as guest:');
    });

    test('@smoke After Continue as Guest -> Proceed to checkout -> go to Step 3 (Billing Address)', async ({
      checkoutPage,
    }) => {
      await checkoutPage.continueAsGuest(guestUser);

      await expect(checkoutPage.proceedToCheckoutFromGuestBtn).toBeVisible();
      await checkoutPage.clickProceedToCheckoutFromGuest();

      await checkoutPage.waitForBillingAddressStepLoaded();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(3);
    });
  });

  test.describe('Step 3 - BILLING ADDRESS', () => {
    test.describe.configure({ mode: 'serial' });

    test.beforeEach(async ({ productPage, checkoutPage }) => {
      await productPage.openFromHome(0);
      await productPage.clickAddToCart();
      await productPage.header.openCart();

      await checkoutPage.waitForCartStepLoaded();
      await checkoutPage.clickProceedToCheckoutFromCart();

      await checkoutPage.waitForSignInStepLoaded();
      await checkoutPage.continueAsGuest(guestUser);

      await checkoutPage.clickProceedToCheckoutFromGuest();
      await checkoutPage.waitForBillingAddressStepLoaded();

      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(3);
    });

    test('@smoke Fill Billing Address and proceed to Payment (Step 4)', async ({
      checkoutPage,
    }) => {
      await checkoutPage.fillBillingAddress(billingAddress);
      await checkoutPage.clickProceedToPayment();

      await checkoutPage.waitForPaymentStepLoaded();
      await expect(checkoutPage.paymentTitle).toBeVisible();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(4);
    });
  });

  test.describe('Step 4 - PAYMENT', () => {
    test.describe.configure({ mode: 'serial' });

    test.beforeEach(async ({ productPage, checkoutPage }) => {
      await checkoutPage.goToPaymentStepAsGuest(productPage, guestUser, billingAddress);

      await expect(checkoutPage.paymentTitle).toBeVisible();
      expect(await checkoutPage.getCurrentWizardStepIndex()).toBe(4);
    });

    test('@smoke Select payment -> confirm -> success -> confirm again -> order confirmation with invoice', async ({
      checkoutPage,
    }) => {
      await checkoutPage.selectPaymentMethod('cash-on-delivery');

      await checkoutPage.clickConfirmPayment();
      await checkoutPage.waitForPaymentSuccessMessage();
      await expect(checkoutPage.paymentSuccessAlert).toContainText('Payment was successful');

      await checkoutPage.clickConfirmPayment();
      await checkoutPage.waitForOrderConfirmation();

      const text = await checkoutPage.getOrderConfirmationText();
      expect(text).toContain('Thanks for your order!');
      expect(text).toMatch(/INV-\d+/);
    });

    test('Confirm button is disabled if payment method is not selected (placeholder selected)', async ({
      checkoutPage,
    }) => {
      await checkoutPage.waitForPaymentStepLoaded();

      const placeholderOption = checkoutPage.paymentMethodSelect.locator('option:checked');
      await expect(placeholderOption).toHaveText(/choose your payment method/i);
      await expect(placeholderOption).toBeDisabled();
      await expect(checkoutPage.paymentConfirmBtn).toBeDisabled();
    });

    test('Can select each payment method value from dropdown', async ({ checkoutPage }) => {
      for (const method of paymentMethods) {
        await checkoutPage.selectPaymentMethod(method.value);
        await expect(checkoutPage.paymentMethodSelect).toHaveValue(method.value);
      }
    });
  });
});
