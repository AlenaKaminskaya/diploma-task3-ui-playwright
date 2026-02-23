import { Locator, Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;

  // Product cards
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly outOfStockBadge: Locator;
  readonly nextButton: Locator;

  // Pagination
  readonly activePageItem: Locator;

  // Search
  readonly searchQueryInput: Locator;
  readonly searchSubmitButton: Locator;
  readonly searchResetButton: Locator;
  readonly searchCaption: Locator;
  readonly searchTerm: Locator;
  readonly searchCompleted: Locator;
  readonly noResults: Locator;

  constructor(page: Page) {
    this.page = page;

    // products
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.productNames = page.locator('[data-test="product-name"]');
    this.productPrices = page.locator('[data-test="product-price"]');
    this.outOfStockBadge = page.locator('[data-test="out-of-stock"]');

    // pagination
    this.activePageItem = page.locator('li.page-item.active a.page-link');
    this.nextButton = page.getByRole('button', { name: /next/i });

    // search
    this.searchQueryInput = page.locator('input[data-test="search-query"]');
    this.searchSubmitButton = page.locator('button[data-test="search-submit"]');
    this.searchResetButton = page.locator('button[data-test="search-reset"]');
    this.searchCaption = page.locator('[data-test="search-caption"]');
    this.searchTerm = page.locator('[data-test="search-term"]');
    this.searchCompleted = page.locator('[data-test="search_completed"]');
    this.noResults = page.locator('[data-test="no-results"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async openProductByIndex(index: number): Promise<void> {
    await this.productCards.nth(index).click();
    await this.page.waitForURL(/\/product\/.+/, { timeout: 20_000 });
    await this.page.waitForLoadState('domcontentloaded');
  }

  async openFirstOutOfStockProductCard(): Promise<boolean> {
    return await this.openProductCardByOutOfStock(true);
  }

  async openFirstInStockProductCard(): Promise<boolean> {
    return await this.openProductCardByOutOfStock(false);
  }

  private async openProductCardByOutOfStock(needOutOfStock: boolean): Promise<boolean> {
    await this.goto();

    while (true) {
      const outOfStockCards = this.productCards.filter({ has: this.outOfStockBadge });
      const inStockCards = this.productCards.filter({ hasNot: this.outOfStockBadge });

      const targetCards = needOutOfStock ? outOfStockCards : inStockCards;
      const count = await targetCards.count();

      if (count > 0) {
        await targetCards.first().click();
        await this.page.waitForURL(/\/product\/.+/);
        return true;
      }

      const nextVisible = await this.nextButton.isVisible().catch(() => false);
      if (!nextVisible) return false;

      const nextDisabled = await this.nextButton.isDisabled().catch(() => true);
      if (nextDisabled) return false;

      await this.nextButton.click();
      await this.page.waitForLoadState('domcontentloaded');
      await this.productCards.first().waitFor({ state: 'visible' });
    }
  }

  // ---------- Search ----------
  async search(query: string): Promise<void> {
    await this.searchQueryInput.waitFor({ state: 'visible' });
    await this.searchQueryInput.fill(query);
    await this.searchSubmitButton.click();

    await this.waitForSearchResults();
  }

  async resetSearch(): Promise<void> {
    await this.searchResetButton.click();
  }

  async isNoResultsVisible(): Promise<boolean> {
    return await this.noResults.isVisible().catch(() => false);
  }

  private async waitForSearchResults(): Promise<void> {
    await this.searchCompleted.waitFor({ state: 'visible' });
    if (await this.noResults.isVisible().catch(() => false)) return;
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async getVisibleNames(limit = 9): Promise<string[]> {
    const count = await this.productNames.count();
    const toRead = Math.min(count, limit);

    const names: string[] = [];
    for (let i = 0; i < toRead; i++) {
      names.push((await this.productNames.nth(i).innerText()).trim());
    }
    return names;
  }

  // ---------- Pagination ----------
  async getProductsCountOnPage(): Promise<number> {
    return await this.productCards.count();
  }

  private pageLinkByNumber(pageNumber: number): Locator {
    return this.page.locator(`a.page-link[aria-label="Page-${pageNumber}"]`);
  }

  async getPageLinkCount(pageNumber: number): Promise<number> {
    return await this.pageLinkByNumber(pageNumber).count();
  }

  async isPageLinkPresent(pageNumber: number): Promise<boolean> {
    return (await this.getPageLinkCount(pageNumber)) > 0;
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.pageLinkByNumber(pageNumber).first().click();
    await this.productCards.first().waitFor({ state: 'visible' });
  }

  async getActivePageText(): Promise<string> {
    return (await this.activePageItem.innerText()).trim();
  }
}
