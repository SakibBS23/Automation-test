import { test, expect } from '@playwright/test';

test('User registration flow - automationexercise.com', async ({ page }) => {
  // Test data
  const name = 'TestUser';
  const email = `testuser+${Date.now()}@yopmail.com`;

  // 1. Launch browser and navigate to URL
  await page.goto('https://automationexercise.com', { waitUntil: 'networkidle', timeout: 30000 });
  
  // 1b. Verify home page is visible
  const logo = page.locator('img[alt*="Website for automation practice"]').first();
  await expect(logo).toBeVisible({ timeout: 30000 });

  // 2a. Click on 'Signup / Login' button
  await page.getByText('Signup / Login').click();

  // 2b. Verify 'New User Signup!' is visible
  const signupHeading = page.getByRole('heading', { name: 'New User Signup!' });
  await expect(signupHeading).toBeVisible({ timeout: 30000 });

  // 2c. Enter name and email address
  await page.getByPlaceholder('Name').fill(name);
  await page.locator('[data-qa="signup-email"]').fill(email);

  // 2d. Click 'Signup' button
  await page.locator('[data-qa="signup-button"]').click();

  // 3. Fill registration details
  // Wait for the account information section
  const accountInfoHeading = page.getByRole('heading', { name: 'Enter Account Information' });
  await expect(accountInfoHeading).toBeVisible({ timeout: 30000 });

  // 3a. Fill Title, Name, Email, Password, Date of birth
  await page.locator('#id_gender1').check(); // Select 'Mr.'
  await page.locator('#password').fill('Test@123');
  
  // Date of birth
  await page.selectOption('[data-qa="days"]', '1');
  await page.selectOption('[data-qa="months"]', '1');
  await page.selectOption('[data-qa="years"]', '1990');

  // 3b & 3c. Select checkboxes
  await page.locator('#newsletter').check();
  await page.locator('#optin').check();

  // 4. Fill Address Information
  await page.locator('[data-qa="first_name"]').fill(name);
  await page.locator('[data-qa="last_name"]').fill('Automation');
  await page.locator('[data-qa="company"]').fill('Brainstation23');
  await page.locator('[data-qa="address"]').fill('Financial Center 8 Stone Street');
  await page.locator('[data-qa="address2"]').fill('Suite 100');
  await page.locator('[data-qa="country"]').selectOption('United States');
  await page.locator('[data-qa="state"]').fill('New York');
  await page.locator('[data-qa="city"]').fill('New York City');
  await page.locator('[data-qa="zipcode"]').fill('10006');
  await page.locator('[data-qa="mobile_number"]').fill('7019976600');

  // 5a. Click 'Create Account' button
  await page.locator('[data-qa="create-account"]').click();

  // 5b. Verify 'ACCOUNT CREATED!' is visible
  const accountCreatedHeading = page.getByRole('heading', { name: 'Account Created!' });
  await expect(accountCreatedHeading).toBeVisible({ timeout: 30000 });

  // 5c. Click 'Continue' button
  await page.locator('[data-qa="continue-button"]').click();

  // 5d. Verify logged in as username is visible
  const loggedInText = page.locator('a:has-text("Logged in as")');
  await expect(loggedInText).toContainText(name, { timeout: 30000 });
});
