// src/factories/PageFactory.ts
import type { Page } from '@playwright/test';
import { HomePage } from '../page-objects/HomePage';
import { ProductPage } from '../page-objects/ProductPage';
import { CheckoutPage } from '../page-objects/CheckoutPage';
import { Header } from '../page-objects/components/header';

export class PageFactory {
  private readonly page: Page;

  private _homePage?: HomePage;
  private _productPage?: ProductPage;
  private _checkoutPage?: CheckoutPage;
  private _header?: Header;

  constructor(page: Page) {
    this.page = page;
  }

  homePage(): HomePage {
    if (!this._homePage) this._homePage = new HomePage(this.page);
    return this._homePage;
  }

  productPage(): ProductPage {
    if (!this._productPage) this._productPage = new ProductPage(this.page);
    return this._productPage;
  }

  checkoutPage(): CheckoutPage {
    if (!this._checkoutPage) this._checkoutPage = new CheckoutPage(this.page);
    return this._checkoutPage;
  }

  header(): Header {
    if (!this._header) this._header = new Header(this.page);
    return this._header;
  }
}
