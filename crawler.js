const { chromium } = require("playwright");
const fs = require("fs");

(async () => {
    const browser = await chromium.launch({
        headless: false,
        slowMo: 100
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("https://www.facebook.com");

    console.log("👉 LOGIN FB xong → nhấn ENTER");
    process.stdin.once("data", async () => {

        const data = JSON.parse(fs.readFileSync("output.json", "utf-8"));

        console.log("👉 Tổng group:", data.length);

        for (let i = 0; i < data.length; i++) {
            const group = data[i];

            console.log(`\n🔗 ${i + 1}/${data.length}`);
            console.log(group.group_name);
            console.log(group.group_link);

            await page.goto(group.group_link);
            await page.waitForTimeout(5000);

            console.log("👉 Bạn hãy click JOIN → xong nhấn ENTER để qua group tiếp");

            await new Promise(resolve => {
                process.stdin.once("data", resolve);
            });
        }

        console.log("✅ DONE hết group");

        await browser.close();
        process.exit();
    });

})();