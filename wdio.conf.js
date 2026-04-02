exports.config = {
    runner: 'local',

    specs: [
        './test/specs/cart-icon.e2e.js',
        './test/specs/cart-adding-items.e2e.js',
        './test/specs/cart-remove-inventory.e2e.js',
        './test/specs/cart-contents.e2e.js',
        './test/specs/cart-remove-cart-page.e2e.js',
        './test/specs/cart-continue-shopping.e2e.js',
        './test/specs/cart-checkout.e2e.js',
        './test/specs/hamburgerMenu.e2e.js'
    ],

    exclude: [],

    maxInstances: 1,

    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: []
        }
    }],

    logLevel: 'warn',

    bail: 0,

    baseUrl: 'https://www.saucedemo.com',

    waitforTimeout: 10000,

    connectionRetryTimeout: 120000,

    connectionRetryCount: 3,

    services: [],

    framework: 'mocha',

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
};