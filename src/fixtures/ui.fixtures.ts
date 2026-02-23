import { test as base, expect } from '@playwright/test';
import { PageFactory } from '../factories/PageFactory';
import { HomePage } from '../page-objects/HomePage';
import { ProductPage } from '../page-objects/ProductPage';
import { CheckoutPage } from '../page-objects/CheckoutPage';
import { Header } from '../page-objects/components/header';

type UIFixtures = {
  factory: PageFactory;
  homePage: HomePage;
  productPage: ProductPage;
  checkoutPage: CheckoutPage;
  header: Header;
};

export const test = base.extend<UIFixtures>({
  factory: async ({ page }, use) => {
    const factory = new PageFactory(page);
    await use(factory);
  },

  homePage: async ({ factory }, use) => {
    await use(factory.homePage());
  },

  productPage: async ({ factory }, use) => {
    await use(factory.productPage());
  },

  checkoutPage: async ({ factory }, use) => {
    await use(factory.checkoutPage());
  },

  header: async ({ factory }, use) => {
    await use(factory.header());
  },
});

export { expect };
