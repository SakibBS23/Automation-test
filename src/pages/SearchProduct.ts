import { Page, Locator, expect } from '@playwright/test';

export class SearchProduct {
    readonly page: Page;
    readonly productsButton: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly productTitle: Locator;
    readonly productPrice: Locator;
    readonly viewProductButton: Locator;
    readonly homePageLogo: Locator;

    constructor(page: Page) {
        this.page = page;
        this.productsButton = page.locator('a[href="/products"]');
        this.searchInput = page.locator('#search_product');
        this.searchButton = page.locator('#submit_search');
        this.productTitle = page.locator('.product-information h2');
        this.productPrice = page.locator('.product-information span span');
        this.viewProductButton = page.locator('.choose a');
        this.homePageLogo = page.locator('img[alt*="Website for automation practice"]').first();
    }

    async navigateToHome() {
        await this.page.goto('https://automationexercise.com', { waitUntil: 'networkidle' });
        await expect(this.homePageLogo).toBeVisible({ timeout: 30000 });
    }

    async navigateToProducts() {
        await this.productsButton.click();
        // Verify we're on the products page
        await expect(this.page).toHaveURL(/.*\/products/);
    }

    async searchProduct(productName: string) {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }

    async viewFirstProduct() {
        await this.viewProductButton.first().click();
    }

    async verifyProductDetails(expectedTitle: string, expectedPrice: string) {
        await expect(this.productTitle).toBeVisible();
        await expect(this.productTitle).toHaveText(expectedTitle);
        await expect(this.productPrice).toBeVisible();
        await expect(this.productPrice).toHaveText(expectedPrice);
    }
}
