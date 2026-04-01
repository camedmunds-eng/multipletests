import Page from './page.js';


class CartPage extends Page {


get cartItems () {

return $$('.cart_item');

}


get checkoutBtn () {

return $('#checkout');

}


async ensureOnPage () {

const url = await browser.getUrl();

if (!url.includes('cart.html')) {

throw new Error('Not on Cart Page');

}

}

}


export default new CartPage();