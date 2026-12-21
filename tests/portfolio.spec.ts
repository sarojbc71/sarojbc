import { test, expect } from "@playwright/test";
for (const width of [320, 390, 768, 1024, 1440]) {
  test("layout at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const path of ["/", "/projects/", "/about/", "/contact/"]) {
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
  const track = page.locator(".ticker .track");
  await expect(track).toHaveCSS("animation-play-state", "paused");
  await track.scrollIntoViewIfNeeded();
  await expect(track).toHaveCSS("animation-play-state", "running");
  await page.click("#menu");
  await expect(page.locator("#menu")).toHaveAttribute("aria-label", "Close menu");
  await page.click('#nav a[href="/#services"]');
  await expect(page.locator("#nav")).toBeHidden();
  // Let the smooth anchor scroll finish before jumping further down.
  await page.waitForTimeout(1500);
  expect(
    await page.evaluate(() => Math.abs(document.querySelector("#services")!.getBoundingClientRect().top)),
  ).toBeLessThan(4);
  await expect(page.locator("html")).not.toHaveClass(/menu-open/);
  await page.locator(".faq").scrollIntoViewIfNeeded();
  await expect(track).toHaveCSS("animation-play-state", "paused");
  await page.click('.faq [role="tab"] >> nth=1');
  await expect(page.locator("#faq-group1")).toBeVisible();
  await expect(page.locator("#faq-group0")).toBeHidden();
  const second = page.locator("#faq-group1 .q").nth(1);
  await second.click();
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#faq-group1 .q").first()).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await page.locator(".reviews .dots button").nth(1).click();
  await expect(page.locator(".reviews .dots button").nth(1)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.goto("/projects/");
  const links = page.locator("article a.go");
  await expect(links).toHaveCount(15);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("href", /^https:/);
    await expect(link).toHaveAttribute("target", "_blank");
  }
});

test("external links open in a new tab", async ({ page }) => {
  await page.goto("/");
  const external = page.locator('a[href^="http"]:not([href*="sarojbc.com"])');
  expect(await external.count()).toBeGreaterThan(0);
  for (const link of await external.all())
    await expect(link).toHaveAttribute("target", "_blank");
});

test("reduced motion keeps the original text and disables animation", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "I design & develop high converting Webflow websites.",
  );
  await expect(page.locator(".ticker .track")).toHaveCSS(
    "animation-name",
    "none",
  );
  await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("contact form steps, validation and success", async ({ page }) => {
  await page.route("**/contact.php", (r) =>
    r.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' }),
  );
  await page.goto("/contact/");
  const form = page.locator(".cf");
  await form.locator(".next").click();
  await expect(form.locator('[data-error="services"]')).toBeVisible();
  await form.locator(".option").first().click();
  await form.locator(".next").click();
  await expect(form).toHaveAttribute("data-step", "2");
  await form.locator(".next").click();
  await expect(form).toHaveAttribute("data-step", "3");
  await form.locator(".send").click();
  await expect(form.locator(".field[data-invalid]")).toHaveCount(2);
  await form.locator("input[name=name]").fill("Alex Morgan");
  await form.locator("input[type=email]").fill("alex@example.com");
  await form.locator(".send").click();
  await expect(form.locator(".done")).toBeVisible();
  await expect(form.locator(".done")).toContainText("Thanks, Alex!");
});

test("404 page has no site chrome and links home", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/404.html");
    await expect(page.locator("h1")).toHaveText("Oops, something went wrong.");
    await expect(page.locator(".site-nav, footer")).toHaveCount(0);
    await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", "noindex");
    await expect(page.locator("a.btn")).toHaveAttribute("href", "/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
