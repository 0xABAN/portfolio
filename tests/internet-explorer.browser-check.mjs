import { runCheck } from "./browser.mjs";

async function checkInternetExplorer(page) {
	const check = (value, message) => { if (!value) throw new Error(message); };
	await page.setViewportSize({ width: 1710, height: 900 });
	await page.route("**/api/views", (route) => route.fulfill({ json: { count: 1 } }));
	await page.route((url) => url.hostname === "w.soundcloud.com", (route) => route.fulfill({ contentType: "text/html", body: "" }));
	await page.reload();
	await page.locator(".taskbar").waitFor({ timeout: 60_000 });
	await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
	await page.evaluate(() => {
		window.openedLinks = [];
		window.open = (...args) => { window.openedLinks.push(args); return null; };
	});

	await page.locator('[data-app-id="internet-explorer"]').dblclick();
	const ie = page.locator("#desktop-window-internet-explorer");
	await ie.waitFor();

	const site = page.frameLocator(".ie__page");
	const address = ie.getByLabel("Address");
	const back = ie.getByRole("button", { name: "◄ Back" });
	const forward = ie.getByRole("button", { name: "Forward ►" });

	await site.getByRole("link", { name: "2026 & why i must change" }).waitFor();
	check(await back.isDisabled(), "Back is enabled on the start page");

	await page.evaluate(() => document.addEventListener("mousemove", (event) => { window.lastMove = [event.clientX, event.clientY]; }));
	const frameBox = await page.locator(".ie__page").boundingBox();
	const [x, y] = [Math.round(frameBox.x + frameBox.width / 2), Math.round(frameBox.y + frameBox.height / 2)];
	await page.mouse.move(x - 5, y - 5);
	await page.mouse.move(x, y);
	const [movedX, movedY] = await page.evaluate(() => window.lastMove);
	check(Math.abs(movedX - x) <= 1 && Math.abs(movedY - y) <= 1, "The cat cannot see the mouse over the web page");

	const historyLength = await page.evaluate(() => history.length);
	await site.getByRole("link", { name: "2026 & why i must change" }).click();
	await site.getByRole("heading", { name: "2026 & why i must change", level: 1 }).waitFor();
	check((await address.inputValue()).endsWith("/blog/2026-and-why-i-must-change"), "Address bar did not follow the link");
	check(await page.evaluate(() => history.length) === historyLength, "Browsing the blog added entries to the real history");

	await back.click();
	await site.getByRole("link", { name: "2026 & why i must change" }).waitFor();
	check(await forward.isEnabled(), "Forward stayed disabled after going back");

	await forward.click();
	await site.getByRole("heading", { name: "2026 & why i must change", level: 1 }).waitFor();

	await address.fill("https://example.com/");
	await address.press("Enter");
	check(await page.evaluate(() => window.openedLinks[0]?.[0]) === "https://example.com/", "Outside sites did not open in a new window");
	await ie.getByText("Done", { exact: true }).waitFor();
}

runCheck(checkInternetExplorer);
