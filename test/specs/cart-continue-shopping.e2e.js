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

describe('Cart - Group 6: Continue Shopping', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

    it('Continue Shopping should return to the inventory page', async () => {
        await $('.shopping_cart_link').click();
        await $('#continue-shopping').click();
        await expect(browser).toHaveUrl(expect.stringContaining('inventory.html'));
        await expect($('.inventory_list')).toBeDisplayed();
    });

    it('should preserve cart badge of "1" after clicking Continue Shopping', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
        await $('.shopping_cart_link').click();
        await $('#continue-shopping').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    it('should show all 6 products after returning via Continue Shopping', async () => {
        await $('.shopping_cart_link').click();
        await $('#continue-shopping').click();
        const items = await $$('.inventory_item');
        expect(items.length).toBe(6);
    });

});