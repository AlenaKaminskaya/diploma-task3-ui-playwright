import { test, expect } from '../src/fixtures/ui.fixtures';

test.describe('HomePage', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test.describe('Smoke', () => {
    test('@smoke at least 1 product card is visible', async ({ homePage }) => {
      await expect(homePage.productCards.first()).toBeVisible();
    });
  });

  test.describe('Product cards', () => {
    test('@smoke first product card shows non-empty title and price in $ format', async ({
      homePage,
    }) => {
      const title = homePage.productNames.first();
      const price = homePage.productPrices.first();

      await expect(title).toBeVisible();
      await expect(title).not.toHaveText('');

      await expect(price).toBeVisible();
      await expect(price).toHaveText(/^\$\d/);
    });
  });

  test.describe('Pagination', () => {
    const PAGE_SIZE = 9;

    test('is visible and Page-1 is active by default', async ({ page }) => {
      await expect(page.locator('ul.pagination')).toBeVisible();
      await expect(page.locator('li.page-item.active a.page-link')).toHaveText('1');
    });

    test(`shows at most ${PAGE_SIZE} product cards per page`, async ({ homePage }) => {
      await expect(homePage.productCards.first()).toBeVisible();

      const count = await homePage.getProductsCountOnPage();
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThanOrEqual(PAGE_SIZE);
    });

    test('Page-2 is either absent OR clickable and shows products', async ({ homePage }) => {
      await test.step('Check if Page-2 exists in pagination', async () => {
        const hasPage2 = await homePage.isPageLinkPresent(2);

        if (!hasPage2) {
          await test.step('If Page-2 does not exist, verify it is truly absent', async () => {
            const page2Count = await homePage.getPageLinkCount(2);
            expect(page2Count).toBe(0);
          });
          return;
        }

        await test.step('If Page-2 exists, open it', async () => {
          await homePage.goToPage(2);
        });

        await test.step('Verify Page-2 becomes active', async () => {
          const active = await homePage.getActivePageText();
          expect(active).toContain('2');
        });

        await test.step('Verify products are shown on Page-2', async () => {
          const countOnPage2 = await homePage.getProductsCountOnPage();
          expect(countOnPage2).toBeGreaterThan(0);
        });
      });
    });
  });

  test.describe('Search', () => {
    test('valid term filters products', async ({ homePage }) => {
      const term = 'Cabinet';

      await homePage.search(term);

      await expect(homePage.searchCaption).toContainText('Searched for');
      await expect(homePage.searchTerm).toHaveText(term);

      const noResultsVisible = await homePage.isNoResultsVisible();
      expect(noResultsVisible).toBe(false);

      const names = await homePage.getVisibleNames(9);
      expect(names.length).toBeGreaterThan(0);

      for (const n of names) {
        expect(n.toLowerCase()).toContain(term.toLowerCase());
      }
    });

    test('invalid term shows "no products found" and zero cards', async ({ homePage }) => {
      const term = 'АБВГД';

      await homePage.search(term);

      await expect(homePage.searchCaption).toContainText('Searched for');
      await expect(homePage.searchTerm).toHaveText(term);

      await expect(homePage.noResults).toBeVisible();
      await expect(homePage.productCards).toHaveCount(0);
    });

    test('reset (X) clears search input', async ({ homePage }) => {
      const query = 'dfgjhgfds';

      await homePage.searchQueryInput.fill(query);
      await expect(homePage.searchQueryInput).toHaveValue(query);

      await homePage.resetSearch();

      await expect(homePage.searchQueryInput).toHaveValue('');
    });
  });

  test.describe('Navigation', () => {
    test('clicking a product card opens Product page', async ({ page, homePage }) => {
      await homePage.openProductByIndex(0);
      await expect(page).toHaveURL(/\/product\/.+/);
    });
  });

  test.describe('Header', () => {
    test('cart icon badge is hidden when cart is empty', async ({ page, header }) => {
      if ((header as any).cartQuantityBadge) {
        await expect((header as any).cartQuantityBadge).toBeHidden();
        return;
      }

      // fallback
      const cartBadge = page.locator('[data-test="cart-quantity"]');
      await expect(cartBadge).toBeHidden();
    });
  });
});
