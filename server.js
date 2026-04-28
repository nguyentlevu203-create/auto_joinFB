// =========================
// FULL LOCAL UI TOOL
// Tech: Node.js + Express + Playwright + Simple HTML UI
// =========================

// ---------- 1. INSTALL ----------
// npm init -y
// npm install express playwright body-parser fs
// npx playwright install

// ---------- 2. FILE: server.js ----------

const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");
const { chromium } = require("playwright");

const app = express();
app.use(bodyParser.json());
app.use(express.static("public"));

// Crawl API
app.post("/crawl", async (req, res) => {
  const { keywords } = req.body;

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto("https://www.facebook.com");

  console.log("👉 LOGIN FB → quay lại browser");
  await new Promise(r => setTimeout(r, 15000));

  let all = [];

  for (let keyword of keywords) {
    await page.goto(`https://www.facebook.com/search/groups/?q=${encodeURIComponent(keyword)}`);
    await page.waitForTimeout(5000);

    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 1500);
      await page.waitForTimeout(2000);
    }

    const data = await page.evaluate((keyword) => {
      const arr = [];
      document.querySelectorAll("a").forEach(a => {
        const href = a.href || "";
        const name = a.innerText || "";

        if (href.includes("/groups/") && name.length > 3) {
          arr.push({
            keyword,
            group_name: name.trim(),
            group_link: href.split("?")[0]
          });
        }
      });
      return arr;
    }, keyword);

    all.push(...data);
  }

  const map = new Map();
  all.forEach(g => map.set(g.group_link, g));
  const unique = Array.from(map.values());

  fs.writeFileSync("data.json", JSON.stringify(unique, null, 2));

  await browser.close();

  res.json({ total: unique.length, data: unique });
});

// Get data
app.get("/data", (req, res) => {
  if (!fs.existsSync("data.json")) return res.json([]);
  res.json(JSON.parse(fs.readFileSync("data.json")));
});

// Start server
app.listen(3000, () => console.log("🚀 http://localhost:3000"));


