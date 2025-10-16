import { test, expect } from '@playwright/test';
import { ShoppingCart } from '../pages/ShoppingCart';

test.describe('Shopping Cart Test Suite', () => {
    let shoppingCart: ShoppingCart;

    test.beforeEach(async ({ page }) => {
        shoppingCart = new ShoppingCart(page);
        await shoppingCart.navigateToHome();
    });

    test('Complete Shopping Cart Flow', async ({ page }) => {
        // 1. Login to the application
        await test.step('Login', async () => {
            await shoppingCart.login('faizulcse@yopmail.com', 'Pass@1234');
            await expect(page.locator('.fa.fa-user')).toBeVisible();
        });

        // 2. Add product to cart with quantity 2
        await test.step('Add product to cart', async () => {
            await shoppingCart.addProductToCart('Premium Polo T-Shirts', '2');
        });
        
        // 3. Proceed to checkout
        await test.step('Proceed to checkout', async () => {
            await shoppingCart.proceedToCheckout();
        });
        
        // 4. Complete order with payment details
        await test.step('Complete order', async () => {
            const paymentDetails = {
                cardName: 'Paypal',
                cardNumber: '4242424242424242',
                cvc: '123',
                expiryMonth: '12',
                expiryYear: '2025'
            };
            
            await shoppingCart.completeOrder(
                'Please deliver during business hours',
                paymentDetails
            );
        });

        // 5. Verify order completion and download invoice
        await test.step('Verify order and download invoice', async () => {
            await expect(shoppingCart.successMessage).toBeVisible();
            await expect(shoppingCart.successMessage).toContainText('Congratulations!');
            
            const downloadPromise = page.waitForEvent('download');
            await shoppingCart.downloadInvoiceButton.click();
            const download = await downloadPromise;
            expect(download.suggestedFilename()).toContain('invoice');
        });
    });
});
