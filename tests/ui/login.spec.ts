import { test } from '../../fixtures';
import { users } from '../../test-data/users';

test.describe('Login', () => {
  test('valid user can log in @smoke @regression', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.expectLoaded();
  });

  test('locked out user sees an error @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await loginPage.expectError('this user has been locked out');
  });

  test('invalid credentials show an error @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.invalid.username, users.invalid.password);
    await loginPage.expectError('do not match any user');
  });

  test('empty username shows a required error @regression', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('', users.standard.password);
    await loginPage.expectError('Username is required');
  });
});
