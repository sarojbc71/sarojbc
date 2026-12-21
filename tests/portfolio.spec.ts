import { test, expect } from "@playwright/test";
for (const width of [320, 390, 768, 1024, 1440]) {
  test("layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const path of ["/", "/projects/", "/about/"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("link[rel=canonical]")).toHaveAttribute(
        "href",
        "https://sarojbc.com" + path,
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images, (img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path,
        )
        .toBeLessThanOrEqual(width);
      if (path === "/projects/")
        await expect(page.locator("article")).toHaveCount(15);
    }
    expect(errors).toEqual([]);
  });
}
test("mobile navigation, animation, FAQ, reviews and project links", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const tape = page.locator(".tape span").first();
  await expect(tape).toHaveCSS("animation-play-state", "paused");
  await tape.scrollIntoViewIfNeeded();
  await expect(tape).toHaveCSS("animation-play-state", "running");
  await page.click("#menu");
  await page.click('#nav a[href="/#services"]');
  await expect(page.locator("#nav")).toBeHidden();
  await page.click(".switch button:nth-child(2)");
  await expect(tape).toHaveCSS("animation-play-state", "paused");
  await page.click("#group1 details:nth-child(2) summary");
  await expect(page.locator("#group1 details:nth-child(2) p")).toBeVisible();
  await page.click('button[aria-label="Next review"]');
  await expect(page.locator(".dots button").nth(1)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/projects/");
  const links = page.locator("article a.go");
  await expect(links).toHaveCount(15);
  for (const link of await links.all())
    await expect(link).toHaveAttribute("href", /^https:/);
});

test("reduced motion keeps the original text and disables animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "I design & develop high converting Webflow websites.",
  );
  await expect(page.locator(".tape span").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator("h1 span")).toHaveCount(0);
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator(".sky .balloon")).toHaveCount(23);
});
