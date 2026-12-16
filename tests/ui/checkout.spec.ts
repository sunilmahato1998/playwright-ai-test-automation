import { test, expect } from '../../fixtures';
import { checkoutInfo } from '../../test-data/users';

test.describe('Cart and checkout', () => {
  test.beforeEach(async ({ loggedIn }) => {
    void loggedIn;
  });

  test('end-to-end purchase @smoke @regression', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.expectItemCount(1);
    await cartPage.checkout();
    await checkoutPage.fillInfo(
      checkoutInfo.firstName,
      checkoutInfo.lastName,
      checkoutInfo.postalCode,
    );
    await expect(checkoutPage.subtotal).toContainText('$29.99');
    await checkoutPage.finish();
    await checkoutPage.expectOrderComplete();
  });

  test('remove item from cart @regression', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.remove('sauce-labs-backpack');
    await cartPage.expectItemCount(0);
  });

  test('checkout requires first name @regression', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
  }) => {
    await inventoryPage.addToCart('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInfo('', checkoutInfo.lastName, checkoutInfo.postalCode);
    await expect(checkoutPage.error).toContainText('First Name is required');
  });
});
