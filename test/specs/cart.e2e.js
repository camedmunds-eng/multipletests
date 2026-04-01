// test/specs/cart.e2e.js
//
// CART - 100% COVERAGE for saucedemo.com
//
// ROOT CAUSE OF PREVIOUS FAILURES:
// ─────────────────────────────────────────────────────────────────
// saucedemo.com stores the cart in the browser's session storage.
// When beforeEach only logs in, items added in test 1 still exist
// in test 2, test 3, and so on. This caused cascading failures:
//
//   Test expected badge "1"  →  received "4" (leftover from prior tests)
//   Test expected 0 cart items → received 5 (leftovers)
//   Test expected "Sauce Labs Backpack" → received "Sauce Labs Fleece Jacket"
//     (because a previous test had already added and removed the backpack,
//      leaving the fleece jacket as the last item in cart)
//
// THE FIX:
//   afterEach now opens the hamburger menu and clicks "Reset App State"
//   after every single test. This wipes the cart clean in session storage
//   so every test starts with a guaranteed empty cart.
//
// SELECTORS USED:
//   .shopping_cart_link      = cart icon top-right, click to go to cart
//   .shopping_cart_badge     = red number badge (only exists when items > 0)
//   .inventory_item          = one product card on the inventory page
//   .inventory_item_name     = the product name text inside a card
//   .btn_inventory           = Add to cart / Remove button on each product
//   .cart_item               = one row inside the cart page
//   .cart_quantity           = shows "1" next to each item in the cart
//   #continue-shopping       = button on cart page → back to inventory
//   #checkout                = button on cart page → checkout form
//   #react-burger-menu-btn   = hamburger menu open button
//   #reset_sidebar_link      = Reset App State link inside menu

const loginPage = require('../pageobjects/login.page.js');

// ── HELPER: wipe the cart after every test ────────────────────────
// This is the critical fix. Without this, every added item persists
// into the next test because saucedemo stores cart in session storage.
async function resetCart() {
    // Navigate to inventory first in case we are on another page
    await browser.url('https://www.saucedemo.com/inventory.html');
    await $('#react-burger-menu-btn').click();
    // Wait for menu to open before clicking reset
    await browser.waitUntil(
        async () => (await $('.bm-menu-wrap').getAttribute('aria-hidden')) === 'false',
        { timeout: 3000, timeoutMsg: 'Menu did not open during cart reset' }
    );
    await $('#reset_sidebar_link').click();
}

describe('Cart - 100% Coverage', () => {

    // Log in fresh before every test
    beforeEach(async () => {
        await loginPage.login();
    });

    // Wipe the cart clean after every test
    // This guarantees the next test always starts with an empty cart
    afterEach(async () => {
        await resetCart();
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 1: CART ICON
    // ════════════════════════════════════════════════════════════

    it('should display the cart icon on the inventory page', async () => {
        // The cart icon must always be visible after login
        await expect($('.shopping_cart_link')).toBeDisplayed();
    });

    it('should show no badge when cart is empty on fresh login', async () => {
        // On a clean login with nothing added, badge must not exist
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    it('should navigate to cart.html when cart icon is clicked', async () => {
        await $('.shopping_cart_link').click();
        await expect(browser).toHaveUrl(expect.stringContaining('cart.html'));
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 2: ADDING ITEMS
    // ════════════════════════════════════════════════════════════

    it('should show badge "1" after adding one item', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    it('should change button text to "Remove" after adding an item', async () => {
        // Previously failed: button showed "Add to cart" because the previous
        // test's item was already in cart, making the button think it was a
        // different state. Now fixed by afterEach reset.
        const btn = await $('.inventory_item:nth-child(1) .btn_inventory');
        // Confirm it starts as "Add to cart" before we click
        await expect(btn).toHaveText('Add to cart');
        await btn.click();
        // Now it must say "Remove"
        await expect(btn).toHaveText('Remove');
    });

    it('should update badge count correctly when 3 items are added', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await $('.inventory_item:nth-child(3) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('3');
    });

    it('should show badge "6" after adding all 6 products', async () => {
        // Previously failed: received "3" because 3 items were already in cart
        // from a prior test. Now fixed by afterEach reset.
        const allBtns = await $$('.btn_inventory');
        for (const btn of allBtns) {
            await btn.click();
        }
        await expect($('.shopping_cart_badge')).toHaveText('6');
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 3: REMOVING FROM INVENTORY PAGE
    // ════════════════════════════════════════════════════════════

    it('should hide badge when item is removed on inventory page', async () => {
        // Previously failed: received "4" instead of "1" because prior tests
        // left 3 items in the cart. Now fixed by afterEach reset.
        const btn = await $('.inventory_item:nth-child(1) .btn_inventory');
        await btn.click();                                          // add → badge = 1
        await expect($('.shopping_cart_badge')).toHaveText('1');
        await btn.click();                                          // remove → badge gone
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    it('should reset button text to "Add to cart" after removing on inventory page', async () => {
        // Previously failed: button showed "Add to cart" immediately because
        // the previous test's state made the button think nothing was added.
        const btn = await $('.inventory_item:nth-child(1) .btn_inventory');
        await btn.click();                        // add → "Remove"
        await expect(btn).toHaveText('Remove');
        await btn.click();                        // remove → "Add to cart"
        await expect(btn).toHaveText('Add to cart');
    });

    it('should decrease badge count when one item is removed on inventory page', async () => {
        // Previously failed: received "5" instead of "2"
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('2');
        await $('.inventory_item:nth-child(1) .btn_inventory').click(); // remove 1st
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 4: CART PAGE CONTENTS
    // ════════════════════════════════════════════════════════════

    it('should show empty cart page when no items were added', async () => {
        // Previously failed: received 5 items because prior tests left items behind
        await $('.shopping_cart_link').click();
        const cartItems = await $$('.cart_item');
        expect(cartItems.length).toBe(0);
    });

    it('should show correct item name in cart matching inventory', async () => {
        // Previously failed: expected "Sauce Labs Backpack" but got
        // "Sauce Labs Fleece Jacket" because a prior test had already
        // added/removed the backpack, leaving a different item in cart.
        const inventoryName = await $(
            '.inventory_item:nth-child(1) .inventory_item_name'
        ).getText();

        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();

        const cartName = await $('.cart_item .inventory_item_name').getText();
        expect(cartName).toBe(inventoryName);
    });

    it('should show quantity of "1" for each item in the cart', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        const qty = await $('.cart_quantity').getText();
        expect(qty).toBe('1');
    });

    it('should show exactly 3 items in cart after adding 3 products', async () => {
        // Previously failed: received 4 because 1 item was left over from a prior test
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await $('.inventory_item:nth-child(3) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        const cartItems = await $$('.cart_item');
        expect(cartItems.length).toBe(3);
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 5: REMOVING FROM CART PAGE
    // ════════════════════════════════════════════════════════════

    it('should remove item when "Remove" is clicked on the cart page', async () => {
        // Previously failed: received 4 items after remove because prior tests
        // left 4 items in cart, so removing 1 still left 4.
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();

        // There must be exactly 1 item before we remove it
        const beforeRemove = await $$('.cart_item');
        expect(beforeRemove.length).toBe(1);

        await $('.cart_item button').click();

        const afterRemove = await $$('.cart_item');
        expect(afterRemove.length).toBe(0);
    });

    it('should update badge after removing one item from cart page', async () => {
        // Previously failed: received "4" instead of "2"
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await $('.shopping_cart_link').click();

        await expect($('.shopping_cart_badge')).toHaveText('2');

        await $('.cart_item button').click();      // remove first item in list

        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    it('should hide badge after removing last item from cart page', async () => {
        // Previously failed: badge still showed because prior tests left extra items
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();

        await expect($('.shopping_cart_badge')).toHaveText('1');

        await $('.cart_item button').click();

        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 6: CONTINUE SHOPPING
    // ════════════════════════════════════════════════════════════

    it('Continue Shopping should return to the inventory page', async () => {
        await $('.shopping_cart_link').click();
        await $('#continue-shopping').click();
        await expect(browser).toHaveUrl(expect.stringContaining('inventory.html'));
        await expect($('.inventory_list')).toBeDisplayed();
    });

    it('should preserve cart badge of "1" after clicking Continue Shopping', async () => {
        // Previously failed: received "3" because prior tests left 2 extra items
        await $('.inventory_item:nth-child(1) .btn_inventory').click();

        // Confirm badge is exactly 1 before going to cart
        await expect($('.shopping_cart_badge')).toHaveText('1');

        await $('.shopping_cart_link').click();
        await $('#continue-shopping').click();

        // Badge must still be exactly 1 after returning — cart was not changed
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    it('should show all 6 products after returning via Continue Shopping', async () => {
        await $('.shopping_cart_link').click();
        await $('#continue-shopping').click();
        const items = await $$('.inventory_item');
        expect(items.length).toBe(6);
    });

    // ════════════════════════════════════════════════════════════
    // GROUP 7: CHECKOUT
    // ════════════════════════════════════════════════════════════

    it('Checkout button should be visible on the cart page', async () => {
        await $('.shopping_cart_link').click();
        await expect($('#checkout')).toBeDisplayed();
    });

    it('Checkout button should navigate to checkout-step-one.html', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        await $('#checkout').click();
        await expect(browser).toHaveUrl(
            expect.stringContaining('checkout-step-one.html')
        );
    });

});