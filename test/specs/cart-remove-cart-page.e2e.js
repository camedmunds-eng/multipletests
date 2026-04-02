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

describe('Cart - Group 5: Removing From Cart Page', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    afterEach(async () => {
        await resetCart();
    });

    it('should remove item when "Remove" is clicked on the cart page', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        const beforeRemove = await $$('.cart_item');
        expect(beforeRemove.length).toBe(1);
        await $('.cart_item button').click();
        const afterRemove = await $$('.cart_item');
        expect(afterRemove.length).toBe(0);
    });

    it('should update badge after removing one item from cart page', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.inventory_item:nth-child(2) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        await expect($('.shopping_cart_badge')).toHaveText('2');
        await $('.cart_item button').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
    });

    it('should hide badge after removing last item from cart page', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await $('.shopping_cart_link').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
        await $('.cart_item button').click();
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

});