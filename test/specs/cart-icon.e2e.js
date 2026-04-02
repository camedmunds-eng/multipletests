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

describe('Cart - Group 1: Cart Icon', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

    it('should display the cart icon on the inventory page', async () => {
        await expect($('.shopping_cart_link')).toBeDisplayed();
    });

    it('should show no badge when cart is empty on fresh login', async () => {
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    it('should navigate to cart.html when cart icon is clicked', async () => {
        await $('.shopping_cart_link').click();
        await expect(browser).toHaveUrl(expect.stringContaining('cart.html'));
    });

});