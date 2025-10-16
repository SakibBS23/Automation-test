import { Page, Locator, expect } from '@playwright/test';

export class ShoppingCart {
    private page: Page;
    private cartButton: Locator;
    private proceedToCheckoutButton: Locator;
    private placeOrderButton: Locator;
    private commentTextArea: Locator;
    private nameOnCard: Locator;
    private cardNumber: Locator;
    private cvc: Locator;
    private expiryMonth: Locator;
    private expiryYear: Locator;
    private payAndConfirmButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.cartButton = page.getByRole('link', { name: ' Cart' });
        this.proceedToCheckoutButton = page.locator('.btn.btn-default.check_out').first();
        this.placeOrderButton = page.locator('.btn.btn-default.check_out').last();
        this.commentTextArea = page.locator('textarea[name="message"]');
        this.nameOnCard = page.locator('input[name="name_on_card"]');
        this.cardNumber = page.locator('input[name="card_number"]');
        this.cvc = page.locator('input[name="cvc"]');
        this.expiryMonth = page.locator('input[name="expiry_month"]');
        this.expiryYear = page.locator('input[name="expiry_year"]');
        this.payAndConfirmButton = page.locator('button[id="submit"]');
    }

    async proceedToCheckout() {
        try {
            // Go to cart
            await this.page.waitForLoadState('networkidle');
            await this.cartButton.hover();
            await this.cartButton.click();
            
            // Wait for cart page and verify quantity
            await this.page.waitForURL(/.*\/view_cart/);
            const quantity = await this.page.locator('.cart_quantity').first();
            await expect(quantity).toBeVisible();
            await expect(quantity).toContainText('2');
            
            // Proceed to checkout
            await this.proceedToCheckoutButton.waitFor();
            await this.proceedToCheckoutButton.click();
            await this.page.waitForLoadState('networkidle');
            
            // Place order
            await this.placeOrderButton.waitFor();
            await this.placeOrderButton.click();
            
        } catch (error) {
            console.error('Checkout error:', error);
            throw error;
        }
    }

    async completeOrder(comment: string, paymentDetails: {
        cardName: string,
        cardNumber: string,
        cvc: string,
        expiryMonth: string,
        expiryYear: string
    }) {
        try {
            // Wait for payment form
            await this.page.waitForLoadState('networkidle');
            await this.commentTextArea.waitFor();
            
            // Fill comment
            await this.commentTextArea.click();
            await this.commentTextArea.fill(comment);
            
            // Fill payment details with explicit waits
            await this.nameOnCard.waitFor();
            await this.nameOnCard.click();
            await this.nameOnCard.fill(paymentDetails.cardName);
            
            await this.cardNumber.waitFor();
            await this.cardNumber.click();
            await this.cardNumber.fill(paymentDetails.cardNumber);
            
            await this.cvc.waitFor();
            await this.cvc.click();
            await this.cvc.fill(paymentDetails.cvc);
            
            await this.expiryMonth.waitFor();
            await this.expiryMonth.click();
            await this.expiryMonth.fill(paymentDetails.expiryMonth);
            
            await this.expiryYear.waitFor();
            await this.expiryYear.click();
            await this.expiryYear.fill(paymentDetails.expiryYear);
            
            // Submit order
            await this.payAndConfirmButton.waitFor();
            await this.payAndConfirmButton.click();
            
        } catch (error) {
            console.error('Payment error:', error);
            throw error;
        }
    }

    async verifyOrderSuccess() {
        try {
            // Wait for order success page
            await this.page.waitForLoadState('networkidle');
            
            // Verify success message
            const successText = await this.page.textContent('.title.text-center');
            expect(successText).toContain('ORDER PLACED');
            
            // Download invoice
            const downloadButton = this.page.locator('a:has-text("Download Invoice")');
            await downloadButton.waitFor();
            
            const downloadPromise = this.page.waitForEvent('download');
            await downloadButton.click();
            
            const download = await downloadPromise;
            await download.saveAs('./downloads/invoice.txt');
            
        } catch (error) {
            console.error('Order verification error:', error);
            throw error;
        }
    }
}