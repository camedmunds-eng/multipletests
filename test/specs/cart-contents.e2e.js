const loginPage = require('../pageobjects/login.page.js');

async function resetCart() {
    await browser.url('https://www.saucedemo.com/inventory.html');
    await $('#react-burger-menu-btn').click();
    await browser.waitUntil(
        async () => (await $('.bm-menu-wrap').getAttribute('aria-hidden')) === 'false',
        { timeout: 3000, timeoutMsg: 'Menu did not open during cart reset' }
    );
    await $('#reset_sidebar_link').click();
}

describe('Cart - Group 4: Cart Page Contents', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

    it('should show empty cart page when no items were added', async () => {
        await $('.shopping_cart_link').click();
        const cartItems = await $$('.cart_item');
        expect(cartItems.length).toBe(0);
    });

    it('should show correct item name in cart matching inventory', async () => {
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
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await $('.inventory_item:nth-child(3) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        const cartItems = await $$('.cart_item');
        expect(cartItems.length).toBe(3);
    });

});