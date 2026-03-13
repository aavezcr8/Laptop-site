const { Builder, By, until } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');

async function testViewLaptop() {

    // GeckoDriver service set karo
    const service = new firefox.ServiceBuilder(
        "D:\\geckodriver\\geckodriver-v0.36.0-win32\\geckodriver.exe"
    );

    // Firefox options (optional but recommended)
    let options = new firefox.Options();

    // Driver build karo
    let driver = await new Builder()
        .forBrowser('firefox')
        .setFirefoxService(service)
        .setFirefoxOptions(options)
        .build();

    try {

        console.log("Opening Prime Computers Shop Page...");

        await driver.get("http://localhost:5000/shop.html");

        // Wait until laptops visible
        await driver.wait(until.elementsLocated(By.className("product-card")), 10000);

        let laptops = await driver.findElements(By.className("product-card"));

        console.log("Total laptops found:", laptops.length);

        if (laptops.length > 0) {
            console.log("TEST PASS ✅: Laptops displayed successfully");
        } else {
            console.log("TEST FAIL ❌: No laptops found");
        }

    } catch (error) {

        console.log("Error occurred:", error);

    } finally {

        await driver.quit();
        console.log("Browser closed");

    }
}

testViewLaptop();