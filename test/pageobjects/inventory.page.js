import Page from './page.js';

class InventoryPage extends Page {

get inventoryList () {
return $('.inventory_list');
}

get burgerMenu () {
return $('#react-burger-menu-btn');
}

get cartIcon () {
return $('.shopping_cart_link');
}

async ensureOnPage () {
const url = await browser.getUrl();
if (!url.includes('inventory.html')) {
throw new Error('Not on Inventory Page');
}
}

async openMenu () {
await this.burgerMenu.click();
}

async goToCart () {
await this.cartIcon.click();
}

open () {
return super.open('inventory.html');
}
}

export default new InventoryPage();