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

describe('Cart - Group 7: Checkout', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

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