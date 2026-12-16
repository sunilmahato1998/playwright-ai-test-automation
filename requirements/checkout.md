# Feature: Checkout (SauceDemo)

As a logged-in customer I can buy products from the inventory.

## Rules
1. A customer can add one or more products to the cart from the product list.
2. The cart icon shows the number of items currently in the cart.
3. From the cart, the customer can remove an item or proceed to checkout.
4. Checkout step one requires First Name, Last Name and Postal Code. A missing
   field shows a specific "<Field> is required" error and blocks the user.
5. Checkout step two shows an order overview with item total, tax and total.
6. Clicking Finish completes the order and shows a confirmation message.
7. Locked-out users cannot log in and therefore cannot check out.
