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

describe('Cart - Group 3: Removing From Inventory Page', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

    it('should hide badge when item is removed on inventory page', async () => {
        const btn = await $('.inventory_item:nth-child(1) .btn_inventory');
        await btn.click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
        await btn.click();
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    it('should reset button text to "Add to cart" after removing on inventory page', async () => {
        const btn = await $('.inventory_item:nth-child(1) .btn_inventory');
        await btn.click();
        await expect(btn).toHaveText('Remove');
        await btn.click();
        await expect(btn).toHaveText('Add to cart');
    });

    it('should decrease badge count when one item is removed on inventory page', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('2');
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

});