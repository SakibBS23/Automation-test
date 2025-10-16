import { Page, Locator, expect } from '@playwright/test';

export class ShoppingCart {
    readonly page: Page;
    readonly signupLoginButton: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly loginButton: Locator;
    readonly productsButton: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;
    readonly viewProductButton: Locator;
    readonly quantityInput: Locator;
    readonly addToCartButton: Locator;
    readonly successModal: Locator;
    readonly continueShoppingButton: Locator;
    readonly cartButton: Locator;
    readonly proceedToCheckoutButton: Locator;
    readonly placeOrderButton: Locator;
    readonly addressDetails: Locator;
    readonly reviewOrder: Locator;
    readonly commentTextArea: Locator;
    readonly nameOnCard: Locator;
    readonly cardNumber: Locator;
    readonly cvc: Locator;
    readonly expiryMonth: Locator;
    readonly expiryYear: Locator;
    readonly payAndConfirmButton: Locator;
    readonly successMessage: Locator;
    readonly downloadInvoiceButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.signupLoginButton = page.locator('a[href="/login"]');
        this.emailInput = page.locator('[data-qa="login-email"]');
        this.passwordInput = page.locator('[data-qa="login-password"]');
        this.loginButton = page.locator('[data-qa="login-button"]');
        this.productsButton = page.locator('a[href="/products"]').first();
        this.searchInput = page.locator('#search_product');
        this.searchButton = page.locator('#submit_search');
        this.viewProductButton = page.locator('.choose a').first();
        this.quantityInput = page.locator('#quantity');
        this.addToCartButton = page.locator('.btn.btn-default.cart');
        this.successModal = page.locator('.modal-content');
        this.continueShoppingButton = page.locator('.modal-footer .btn-success');
        this.cartButton = page.getByRole('link', { name: ' Cart' });
        this.proceedToCheckoutButton = page.locator('a.btn.btn-default.check_out');
        this.placeOrderButton = page.locator('a.btn.btn-default.check_out').last();
        this.addressDetails = page.locator('.checkout-information');
        this.reviewOrder = page.locator('.cart_info');
        this.commentTextArea = page.locator('textarea[name="message"]');
        this.nameOnCard = page.locator('input[name="name_on_card"]');
        this.cardNumber = page.locator('input[name="card_number"]');
        this.cvc = page.locator('input[name="cvc"]');
        this.expiryMonth = page.locator('input[name="expiry_month"]');
        this.expiryYear = page.locator('input[name="expiry_year"]');
        this.payAndConfirmButton = page.locator('button[id="submit"]');
        this.successMessage = page.locator('[data-qa="order-placed"]');
        this.downloadInvoiceButton = page.locator('[data-qa="download-invoice"]');
    }

    async navigateToHome() {
        await this.page.goto('https://automationexercise.com', { waitUntil: 'networkidle' });
    }

    async login(email: string, password: string) {
        await this.signupLoginButton.click();
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async addProductToCart(productName: string, quantity: string) {
        // Navigate to products page
        await this.page.waitForLoadState('networkidle');
        await this.productsButton.waitFor({ state: 'visible' });
        await this.productsButton.click();
        await this.page.waitForURL(/.*\/products/);
        
        // Search for product
        await this.searchInput.waitFor({ state: 'visible' });
        await this.searchInput.fill(productName);
        await this.searchButton.click();
        await this.page.waitForSelector('.features_items');
        await this.page.waitForLoadState('networkidle');
        
        // View product details
        await this.viewProductButton.waitFor({ state: 'visible' });
        await this.viewProductButton.click();
        await this.page.waitForURL(/.*\/product_details/);
        
        // Set quantity and add to cart
        await this.quantityInput.waitFor({ state: 'visible' });
        await this.quantityInput.click({ clickCount: 3 }); // Select all text
        await this.quantityInput.fill(quantity);
        await this.addToCartButton.click();
        
        // Handle success modal
        await expect(this.successModal).toBeVisible({ timeout: 10000 });
        await expect(this.successModal).toContainText('Added!');
        await this.continueShoppingButton.click();
    }

    async proceedToCheckout() {
        // Go to cart
        await this.page.waitForLoadState('networkidle');
        await this.cartButton.hover();
        await this.cartButton.click();
        await this.page.waitForURL(/.*\/view_cart/);

        // Verify cart content
        await expect(this.page.locator('.cart_info')).toBeVisible();
        await expect(this.page.locator('.cart_quantity')).toContainText('2');

        // Click Proceed To Checkout
        await this.page.locator('.btn.btn-default.check_out').first().click();
        await this.page.waitForLoadState('networkidle');

        // Click Place Order
        await this.page.locator('.btn.btn-default.check_out').last().click();
    }

    async completeOrder(comment: string, paymentDetails: {
        cardName: string,
        cardNumber: string,
        cvc: string,
        expiryMonth: string,
        expiryYear: string
    }) {
        try {
            // Fill delivery comment
            await this.commentTextArea.fill(comment);
            
            // Fill payment details
            await Promise.all([
                this.nameOnCard.fill(paymentDetails.cardName),
                this.cardNumber.fill(paymentDetails.cardNumber),
                this.cvc.fill(paymentDetails.cvc),
                this.expiryMonth.fill(paymentDetails.expiryMonth),
                this.expiryYear.fill(paymentDetails.expiryYear)
            ]);
            
            // Submit payment
            await this.payAndConfirmButton.click();
            await this.page.waitForLoadState('networkidle');
            
        } catch (error) {
            console.error('Payment error:', error);
            throw error;
        }
    }

    async verifyOrderSuccess() {
        try {
            // Wait for confirmation page to load
            await this.page.waitForLoadState('networkidle');
            
            // Verify order confirmation
            const titleSelector = '.title.text-center';
            await this.page.waitForSelector(titleSelector, { state: 'visible' });
            const titleElement = this.page.locator(titleSelector);
            const confirmMessage = await titleElement.textContent();
            
            if (!confirmMessage) {
                throw new Error('Could not find confirmation message');
            }
            
            expect(confirmMessage).toContain('ORDER PLACED!');
            
            // Download invoice
            const downloadPromise = this.page.waitForEvent('download');
            await this.downloadInvoiceButton.click();
            const download = await downloadPromise;
            
            // Ensure downloads directory exists
            await this.page.evaluate(() => {
                const fs = require('fs');
                if (!fs.existsSync('./downloads')) {
                    fs.mkdirSync('./downloads');
                }
            });
            
            await download.saveAs('./downloads/invoice.txt');
            return true;
        } catch (error) {
            console.error('Order verification error:', error);
            throw error;
        }
    }
}
