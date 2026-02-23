import { test, expect } from '../src/fixtures/ui.fixtures';

test.describe('ProductCard', () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeEach(async ({ productPage }) => {
    await productPage.openFromHome(0); // open any product
  });

  test.describe('Smoke', () => {
    test('@smoke opens and shows product name', async ({ page, productPage }) => {
      await expect(page).toHaveURL(/\/product\/.+/);
      await expect(productPage.productName).toBeVisible();
    });

    test('@smoke shows non-empty product name', async ({ productPage }) => {
      const name = await productPage.getProductNameText();
      expect(name.length).toBeGreaterThan(0);
    });

    test('@smoke shows non-empty product description', async ({ productPage }) => {
      const desc = await productPage.getProductDescriptionText();
      expect(desc.length).toBeGreaterThan(0);
    });
  });

  test.describe('Quantity', () => {
    test('defaults to 1', async ({ productPage }) => {
      await expect(productPage.quantityInput).toHaveValue('1');
    });

    test('increase and decrease update quantity', async ({ productPage }) => {
      const initial = await productPage.getQuantityValue();
      expect(initial).toBe(1);

      await productPage.increaseQuantity(1);
      await expect(productPage.quantityInput).toHaveValue(String(initial + 1));

      await productPage.decreaseQuantity(1);
      await expect(productPage.quantityInput).toHaveValue(String(initial));
    });

    test('cannot decrease below 1', async ({ productPage }) => {
      await expect(productPage.quantityInput).toHaveValue('1');
      await productPage.decreaseQuantity(1);
      await expect(productPage.quantityInput).toHaveValue('1');
    });
  });

  test.describe('Favourites', () => {
    test('shows unauthorized error when adding to favourites without login', async ({
      page,
      productPage,
    }) => {
      // Ensure logged out state
      await page.context().clearCookies();
      await page.reload();

      await expect(productPage.header.signInLink).toBeVisible();
      await expect(productPage.header.userMenu).toHaveCount(0);

      await productPage.clickAddToFavourites();
      await expect(productPage.errorToast).toBeVisible();
      await expect(productPage.errorToast).toContainText(/unauthorized/i);
    });
  });

  test.describe('Cart & navigation', () => {
    test('@smoke after "Add to cart" user can open checkout from header', async ({
      page,
      productPage,
    }) => {
      await expect(productPage.addToCartButton).toBeEnabled();

      await productPage.clickAddToCart();
      await productPage.header.openCart();

      await expect(page).toHaveURL(/\/checkout/);
    });
  });
});

test.describe('Product Page - Add to cart button state', () => {
  test.describe.configure({ mode: 'serial' });

  test('in stock product: "Add to cart" is enabled', async ({ homePage, productPage }) => {
    const opened = await homePage.openFirstInStockProductCard();
    if (!opened) return; // dataset can vary

    await expect(productPage.addToCartButton).toBeEnabled();
  });

  test('out of stock product: "Add to cart" is disabled', async ({ homePage, productPage }) => {
    const opened = await homePage.openFirstOutOfStockProductCard();
    if (!opened) return; // dataset can vary

    await expect(productPage.addToCartButton).toBeDisabled();
  });
});
