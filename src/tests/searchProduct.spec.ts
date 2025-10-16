import { test, expect } from '@playwright/test';
import { SearchProduct } from '../pages/SearchProduct';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

// Read and parse the CSV file
const records = parse(fs.readFileSync(path.join(__dirname, '../data/products.csv')), {
    columns: true,
    skip_empty_lines: true
});

test.describe('Product Search Functionality', () => {
    records.forEach((record: { title: string, price: string }) => {
        test(`Search for product: ${record.title}`, async ({ page }) => {
            const searchProduct = new SearchProduct(page);

            // 1. Launch browser and verify homepage
            await searchProduct.navigateToHome();

            // 2. Go to products page
            await searchProduct.navigateToProducts();

            // 3. Search and verify product
            await searchProduct.searchProduct(record.title);
            await searchProduct.viewFirstProduct();
            await searchProduct.verifyProductDetails(record.title, record.price);
        });
    });
});
