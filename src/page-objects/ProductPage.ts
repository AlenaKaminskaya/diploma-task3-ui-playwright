import type { Locator, Page } from '@playwright/test';
import { Header } from './components/header';

export class ProductPage {
  readonly page: Page;
  readonly header: Header;

  // Product details
  readonly productName: Locator;
  readonly productDescription: Locator;

  // Quantity
  readonly quantityInput: Locator;
  readonly increaseQuantityButton: Locator;
  readonly decreaseQuantityButton: Locator;

  // Actions
  readonly addToCartButton: Locator;
  readonly addToFavouritesButton: Locator;

  // Alerts
  readonly errorToast: Locator;

  constructor(page: Page) {
    this.page = page;
    this.header = new Header(page);

    this.productName = page.locator('[data-test="product-name"]');
    this.productDescription = page.locator('[data-test="product-description"]');

    this.quantityInput = page.locator('[data-test="quantity"]');
    this.increaseQuantityButton = page.locator('[data-test="increase-quantity"]');
    this.decreaseQuantityButton = page.locator('[data-test="decrease-quantity"]');

    this.addToCartButton = page.locator('[data-test="add-to-cart"]');
    this.addToFavouritesButton = page.locator('[data-test="add-to-favorites"]');

    this.errorToast = page.locator('#toast-container .toast-error');
  }

  async openFromHome(productIndex = 0): Promise<void> {
    await this.page.goto('https://practicesoftwaretesting.com/', { waitUntil: 'domcontentloaded' });

    const productLinks = this.page.locator('a[href^="/product/"]');
    await productLinks.first().waitFor({ state: 'visible' });

    await productLinks.nth(productIndex).click();
    await this.page.waitForURL(/\/product\/.+/);

    // Ensure the product UI is ready
    await this.productName.waitFor({ state: 'visible' });
  }

  async getProductNameText(): Promise<string> {
    return (await this.productName.innerText()).trim();
  }

  async getProductDescriptionText(): Promise<string> {
    return (await this.productDescription.innerText()).trim();
  }

  async getQuantityValue(): Promise<number> {
    return Number(await this.quantityInput.inputValue());
  }

  async increaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.increaseQuantityButton.click();
    }
  }

  async decreaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i += 1) {
      await this.decreaseQuantityButton.click();
    }
  }

  async clickAddToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async clickAddToFavourites(): Promise<void> {
    await this.addToFavouritesButton.click();
  }
}
