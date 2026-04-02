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

describe('Cart - Group 2: Adding Items', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

    it('should show badge "1" after adding one item', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    it('should change button text to "Remove" after adding an item', async () => {
        const btn = await $('.inventory_item:nth-child(1) .btn_inventory');
        await expect(btn).toHaveText('Add to cart');
        await btn.click();
        await expect(btn).toHaveText('Remove');
    });

    it('should update badge count correctly when 3 items are added', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await $('.inventory_item:nth-child(3) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('3');
    });

    it('should show badge "6" after adding all 6 products', async () => {
        const allBtns = await $$('.btn_inventory');
        for (const btn of allBtns) {
            await btn.click();
        }
        await expect($('.shopping_cart_badge')).toHaveText('6');
    });

});