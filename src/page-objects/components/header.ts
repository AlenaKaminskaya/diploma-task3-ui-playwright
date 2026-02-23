import { Locator, Page } from '@playwright/test';

export class Header {
  readonly page: Page;

  // Main nav links/icons
  readonly homeLink: Locator;
  readonly categoriesDropdown: Locator;
  readonly contactLink: Locator;
  readonly signInLink: Locator;
  readonly userMenu: Locator;

  // Cart
  readonly cartLink: Locator;
  readonly cartQuantityBadge: Locator;

  constructor(page: Page) {
    this.page = page;

    // Top navigation
    this.homeLink = page.locator('a[data-test="nav-home"]');
    this.categoriesDropdown = page.locator('[data-test="nav-categories"]');
    this.contactLink = page.locator('a[data-test="nav-contact"]');
    this.signInLink = page.locator('a[data-test="nav-sign-in"]');
    this.userMenu = page.locator('[data-test="nav-menu"]');

    // Cart
    this.cartLink = page.locator('a[data-test="nav-cart"]');
    this.cartQuantityBadge = page.locator('[data-test="cart-quantity"]');
  }

  async waitForHeader(timeout = 20_000) {
    // минимально надёжно: ждём, что появился cart icon/link
    await this.cartLink.waitFor({ state: 'visible', timeout });
  }

  // ---------- Cart ----------
  async openCart() {
    await this.cartLink.click();
  }

  async isCartBadgeVisible(): Promise<boolean> {
    return await this.cartQuantityBadge.isVisible();
  }

  async getCartBadgeText(): Promise<string> {
    // Если бейджа нет — вернём пустую строку
    const visible = await this.isCartBadgeVisible();
    if (!visible) return '';
    return (await this.cartQuantityBadge.innerText()).trim();
  }

  // Удобный метод, если в тесте хочешь сравнить число
  async getCartQuantity(): Promise<number> {
    const t = await this.getCartBadgeText();
    const n = Number(t);
    return Number.isFinite(n) ? n : 0;
  }

  // ---------- Navigation helpers ----------
  async goHome() {
    // если data-test нет, можно заменить на текст "Home"
    if (await this.homeLink.count()) {
      await this.homeLink.click();
    } else {
      await this.page.getByRole('link', { name: 'Home' }).click();
    }
  }
}
