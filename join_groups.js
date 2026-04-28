const { chromium } = require("playwright");
const fs = require("fs");

// delay helper
const delay = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {

    const browser = await chromium.launch({
        headless: false,
        slowMo: 100
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    // mở facebook
    await page.goto("https://www.facebook.com");

    console.log("👉 LOGIN FB xong → nhấn ENTER");
    process.stdin.once("data", async () => {

        const groups = JSON.parse(fs.readFileSync("output.json", "utf-8"));

        console.log("👉 Tổng group:", groups.length);

        for (let i = 0; i < groups.length; i++) {

            const g = groups[i];

            console.log(`\n==============================`);
            console.log(`🔗 ${i + 1}/${groups.length}`);
            console.log(g.group_name);
            console.log(g.group_link);

            await page.goto(g.group_link, { waitUntil: "domcontentloaded" });

            await delay(5000);

            // highlight nút JOIN
            await page.evaluate(() => {

                const btns = Array.from(document.querySelectorAll("div[role='button']"));

                const joinBtn = btns.find(b =>
                    b.innerText.includes("Join") ||
                    b.innerText.includes("Tham gia")
                );

                if (joinBtn) {
                    joinBtn.style.border = "4px solid red";
                    joinBtn.style.background = "yellow";
                    joinBtn.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            });

            console.log("👉 Click JOIN → quay lại terminal → nhấn ENTER");

            // đợi bạn bấm enter hoặc auto skip
            await Promise.race([
                new Promise(resolve => process.stdin.once("data", resolve)),
                delay(20000) // 20s auto skip
            ]);

            // delay chống block
            await delay(3000 + Math.random() * 3000);
        }

        console.log("✅ DONE toàn bộ group");

        await browser.close();
        process.exit();

    });

})();