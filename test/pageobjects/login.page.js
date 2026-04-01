// test/pageobjects/login.page.js

class LoginPage {

    get usernameInput() { return $('#user-name'); }
    get passwordInput() { return $('#password'); }
    get loginButton()   { return $('#login-button'); }

    async login(username = 'standard_user', password = 'secret_sauce') {
        // Use full URL instead of '/' to avoid baseUrl config issues
        await browser.url('https://www.saucedemo.com/');
        await this.usernameInput.setValue(username);
        await this.passwordInput.setValue(password);
        await this.loginButton.click();
        await browser.waitUntil(
            async () => (await browser.getUrl()).includes('inventory.html'),
            { timeout: 5000, timeoutMsg: 'Login failed - did not reach inventory.html' }
        );
    }
}

module.exports = new LoginPage();