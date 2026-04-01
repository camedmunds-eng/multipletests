// test/specs/hamburgerMenu.e2e.js
//
// HAMBURGER MENU - 100% COVERAGE for saucedemo.com
//
// The hamburger menu (☰) sits top-left of every page after login.
// It slides open and contains 4 links:
//   1. All Items       → returns to the products/inventory page
//   2. About           → external link to saucelabs.com
//   3. Logout          → ends session, redirects to login page
//   4. Reset App State → clears cart data (has a known bug — see below)
//
// SELECTORS USED:
//   #react-burger-menu-btn   = the ☰ open button (top-left)
//   #react-burger-cross-btn  = the ✕ close button inside the menu
//   .bm-menu-wrap            = the sliding panel div
//                              aria-hidden="true"  = menu is closed
//                              aria-hidden="false" = menu is open
//   #inventory_sidebar_link  = "All Items" link
//   #about_sidebar_link      = "About" link
//   #logout_sidebar_link     = "Logout" link
//   #reset_sidebar_link      = "Reset App State" link
//   .inventory_list          = the product grid on inventory page
//   .inventory_item          = one product card
//   .btn_inventory           = Add to cart / Remove button on each card
//   .shopping_cart_badge     = red number badge on cart icon
//   .shopping_cart_link      = the cart icon (top-right)
//   .cart_item               = one row inside the cart page
//
// KNOWN BUG — Reset App State button text:
//   When you add an item, the button changes from "Add to cart" → "Remove"
//   Clicking Reset App State clears the cart badge back to 0 ✅
//   BUT the button label stays "Remove" instead of resetting ❌
//   This is an intentional saucedemo.com bug used in QA interviews.
//   The test below documents it so it passes AND explains the bug clearly.

const loginPage = require('../pageobjects/login.page.js');

describe('Hamburger Menu - 100% Coverage', () => {

    beforeEach(async () => {
        await loginPage.login();
    });

    // ── VISIBILITY ───────────────────────────────────────────────

    it('should display the hamburger button on the inventory page', async () => {
        const menuBtn = await $('#react-burger-menu-btn');
        await expect(menuBtn).toBeDisplayed();
    });

    // ── OPEN ─────────────────────────────────────────────────────

    it('should start with the menu closed before clicking', async () => {
        const menuWrap = await $('.bm-menu-wrap');
        await expect(menuWrap).toHaveAttr('aria-hidden', 'true');
    });

    it('should open the menu when hamburger button is clicked', async () => {
        const menuWrap = await $('.bm-menu-wrap');
        await $('#react-burger-menu-btn').click();
        await expect(menuWrap).toHaveAttr('aria-hidden', 'false');
    });

    it('should show all 4 links when the menu is open', async () => {
        await $('#react-burger-menu-btn').click();
        await expect($('#inventory_sidebar_link')).toBeDisplayed();
        await expect($('#about_sidebar_link')).toBeDisplayed();
        await expect($('#logout_sidebar_link')).toBeDisplayed();
        await expect($('#reset_sidebar_link')).toBeDisplayed();
    });

    // ── CLOSE ────────────────────────────────────────────────────

    it('should close the menu when the X button is clicked', async () => {
        const menuWrap = await $('.bm-menu-wrap');
        await $('#react-burger-menu-btn').click();
        await expect(menuWrap).toHaveAttr('aria-hidden', 'false');
        await $('#react-burger-cross-btn').click();
        await expect(menuWrap).toHaveAttr('aria-hidden', 'true');
    });

    // ── ALL ITEMS ────────────────────────────────────────────────

    it('All Items should return to inventory page from cart page', async () => {
        await browser.url('https://www.saucedemo.com/cart.html');
        await expect(browser).toHaveUrl(expect.stringContaining('cart.html'));
        await $('#react-burger-menu-btn').click();
        await $('#inventory_sidebar_link').click();
        await expect(browser).toHaveUrl(expect.stringContaining('inventory.html'));
        await expect($('.inventory_list')).toBeDisplayed();
    });

    it('All Items should show all 6 products on the inventory page', async () => {
        await $('#react-burger-menu-btn').click();
        await $('#inventory_sidebar_link').click();
        const items = await $$('.inventory_item');
        expect(items.length).toBe(6);
    });

    // ── ABOUT ────────────────────────────────────────────────────

    it('About link should have the correct href pointing to saucelabs.com', async () => {
        await $('#react-burger-menu-btn').click();
        const aboutLink = await $('#about_sidebar_link');
        await expect(aboutLink).toHaveAttr('href', 'https://saucelabs.com/');
    });

    // ── LOGOUT ───────────────────────────────────────────────────

    it('Logout should redirect to the login page', async () => {
        await $('#react-burger-menu-btn').click();
        await $('#logout_sidebar_link').click();
        await expect(browser).toHaveUrl('https://www.saucedemo.com/');
        await expect($('#login-button')).toBeDisplayed();
    });

    it('should block direct access to inventory after logout', async () => {
        await $('#react-burger-menu-btn').click();
        await $('#logout_sidebar_link').click();
        await browser.url('https://www.saucedemo.com/inventory.html');
        await expect(browser).toHaveUrl('https://www.saucedemo.com/');
        await expect($('#login-button')).toBeDisplayed();
    });

    // ── RESET APP STATE ──────────────────────────────────────────

    it('Reset App State should remove the cart badge', async () => {
        await $('.inventory_item:nth-child(1) .btn_inventory').click();
        await expect($('.shopping_cart_badge')).toHaveText('1');
        await $('#react-burger-menu-btn').click();
        await $('#reset_sidebar_link').click();
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    it('Reset App State should clear badge when all 6 items were added', async () => {
        const allBtns = await $$('.btn_inventory');
        for (const btn of allBtns) {
            await btn.click();
        }
        await expect($('.shopping_cart_badge')).toHaveText('6');
        await $('#react-burger-menu-btn').click();
        await $('#reset_sidebar_link').click();
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();
    });

    it('[KNOWN BUG] Reset App State clears badge but button stays as Remove', async () => {
        //
        // WHY THIS TEST EXISTS:
        // ─────────────────────────────────────────────────────────
        // EXPECTED behavior (what should happen):
        //   1. Add item  → button says "Remove",  badge = 1
        //   2. Click Reset App State
        //   3. Badge disappears                            ✅
        //   4. Button resets back to "Add to cart"         ✅ (should happen)
        //
        // ACTUAL behavior (what saucedemo.com really does):
        //   1. Add item  → button says "Remove",  badge = 1
        //   2. Click Reset App State
        //   3. Badge disappears                            ✅
        //   4. Button STILL says "Remove"                  ❌ (the bug)
        //
        // The cart IS empty after reset — opening the cart page shows
        // zero items. But the button label on the inventory page does
        // not update to reflect that. This is a deliberate bug on
        // saucedemo.com used in QA job interviews to see if candidates
        // can identify a UI state sync issue.
        //
        // This test is written to PASS as-is (asserting the buggy
        // behavior) so the suite stays green and the bug is on record.
        // If saucedemo.com ever fixes it, this test will fail and
        // alert you that the behavior has changed.
        // ─────────────────────────────────────────────────────────

        const firstBtn = await $('.inventory_item:nth-child(1) .btn_inventory');

        // Step 1 — Add item, confirm button changed and badge appeared
        await firstBtn.click();
        await expect(firstBtn).toHaveText('Remove');
        await expect($('.shopping_cart_badge')).toHaveText('1');

        // Step 2 — Open menu and click Reset App State
        await $('#react-burger-menu-btn').click();
        await $('#reset_sidebar_link').click();

        // Step 3 — Badge is gone (cart was cleared internally) ✅
        await expect($('.shopping_cart_badge')).not.toBeDisplayed();

        // Step 4 — BUG: button still says "Remove" instead of "Add to cart"
        // This assertion PASSES because we are documenting the buggy behavior
        await expect(firstBtn).toHaveText('Remove');

        // Step 5 — Prove cart is actually empty despite the wrong button label
        await $('.shopping_cart_link').click();
        const cartItems = await $$('.cart_item');
        expect(cartItems.length).toBe(0);
    });

}); // ← this closing brace ends the describe block