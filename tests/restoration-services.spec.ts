import { test, expect, type Page } from "@playwright/test";
import { LeadSchema } from "../lib/lead-contract";
const ids = [
  "carpet-cleaning",
  "upholstery-cleaning",
  "rugs-cleaning",
  "mattress-cleaning",
  "leather-cleaning",
  "commercial-cleaning",
  "end-of-lease-cleaning",
  "stain-and-odour-removal",
  "tile-cleaning",
  "pest-control",
  "car-seats-cleaning",
];
async function fill(page: Page) {
  await page.locator("#ar-name").fill("Synthetic QA");
  await page.locator("#ar-phone").fill("0400000000");
  await page.locator("#ar-suburb").fill("Synthetic test suburb");
}
async function noOverflow(page: Page) {
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
}
test("responsive composition, semantic controls and eleven illustrated services", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: width === 1440 ? 1000 : 900 });
    await page.goto("/services");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".ar-service-trigger")).toHaveCount(11);
    await noOverflow(page);
    for (const id of ids) {
      const button = page.locator(`#trigger-${id}`);
      if ((await button.getAttribute("aria-expanded")) !== "true")
        await button.click();
      await expect(page.locator(`#detail-${id}`)).toBeVisible();
      await page.locator(`#detail-${id} img`).scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          page
            .locator(`#detail-${id} img`)
            .evaluate(
              (e: HTMLImageElement) => e.complete && e.naturalWidth > 0,
            ),
        )
        .toBeTruthy();
      await noOverflow(page);
      await expect(page.locator(`#detail-${id} li`).first()).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});
test("all service enquiry actions preserve human context and satisfy the existing API schema", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const bodies: Record<string, unknown>[] = [];
  await page.route("**/api/quote", async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status: 503, json: { status: "unavailable" } });
  });
  await page.goto("/services");
  await fill(page);
  for (const id of ids) {
    const button = page.locator(`#trigger-${id}`);
    if ((await button.getAttribute("aria-expanded")) !== "true")
      await button.click();
    await page.locator(`#detail-${id} .ar-text-link`).click();
    await expect(page.locator("#ar-service")).toHaveValue(id);
    await expect(page.locator("#ar-form-title")).toBeFocused();
    const count = bodies.length;
    const sent = page.waitForResponse((r) => r.url().endsWith("/api/quote"));
    await page.locator(".ar-submit").click();
    await sent;
    await expect.poll(() => bodies.length).toBe(count + 1);
    await expect(page.locator(".ar-form-status")).toContainText(
      "not been sent",
    );
    const { website, ...body } = bodies.at(-1)!;
    expect(website).toBe("");
    expect(LeadSchema.safeParse(body).success).toBeTruthy();
    expect(body.sourcePage).toBe("/services");
    expect(body.leadSource).toBe("service-page");
    expect(body.description).toContain(id);
    await expect(page.locator("#ar-name")).toHaveValue("Synthetic QA");
  }
  expect(bodies).toHaveLength(11);
});
test("five packages prefill, validate and clear stale context on generic quote", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const bodies: Record<string, unknown>[] = [];
  await page.route("**/api/quote", async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status: 503, json: { status: "unavailable" } });
  });
  await page.goto("/services");
  await fill(page);
  for (let i = 0; i < 5; i++) {
    await page.locator(".ar-package > button").nth(i).click();
    await expect(page.locator(".ar-selected-package")).toBeVisible();
    const count = bodies.length;
    const sent = page.waitForResponse((r) => r.url().endsWith("/api/quote"));
    await page.locator(".ar-submit").click();
    await sent;
    await expect.poll(() => bodies.length).toBe(count + 1);
    await expect(page.locator(".ar-form-status")).toContainText(
      "not been sent",
    );
    const { website, ...body } = bodies.at(-1)!;
    expect(website).toBe("");
    expect(LeadSchema.safeParse(body).success).toBeTruthy();
    expect(body.package).toBeTruthy();
  }
  await page.locator(".ar-header-quote").click();
  await expect(page.locator("#ar-service")).toHaveValue("");
  await expect(page.locator(".ar-selected-package")).toHaveCount(0);
});
test("validation, retry identity, durable acceptance and second enquiry", async ({
  page,
}) => {
  const keys: string[] = [];
  let tries = 0;
  await page.route("**/api/quote", async (route) => {
    keys.push(route.request().headers()["idempotency-key"]);
    tries++;
    await route.fulfill({
      status: tries < 3 ? 200 : 201,
      json:
        tries < 3
          ? { status: "accepted" }
          : { status: "accepted", durableId: "synthetic-record-only" },
    });
  });
  await page.goto("/services");
  await page.locator(".ar-submit").click();
  await expect(page.locator("#ar-service")).toBeFocused();
  expect(tries).toBe(0);
  await page.locator("#ar-service").selectOption("carpet-cleaning");
  await fill(page);
  await page.locator("#ar-email").fill("bad");
  await page.locator(".ar-submit").click();
  await expect(page.locator("#ar-email")).toBeFocused();
  expect(tries).toBe(0);
  await page.locator("#ar-email").fill("qa@example.invalid");
  for (let i = 0; i < 2; i++) {
    await page.locator(".ar-submit").click();
    await expect(page.locator(".ar-form-status")).toContainText(
      "not been sent",
    );
  }
  expect(keys[0]).toBe(keys[1]);
  await page.locator("#ar-details").fill("Changed synthetic scope");
  await page.locator(".ar-submit").click();
  await expect(page.locator(".ar-form-status")).toContainText(
    "received your quote request",
  );
  expect(keys[2]).not.toBe(keys[1]);
  await expect(page.locator("#ar-name")).toBeDisabled();
  await page.locator(".ar-header-quote").click();
  await expect(page.locator("#ar-name")).toBeEnabled();
  await expect(page.locator("#ar-name")).toHaveValue("");
});
test("keyboard service disclosure, reduced motion and data-saving media fallback", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/services");
  await page.locator("#trigger-upholstery-cleaning").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#detail-upholstery-cleaning")).toBeVisible();
  await expect(page.locator(".ar-media video").first()).not.toHaveAttribute(
    "src",
  );
  await expect(page.locator(".ar-media picture img").first()).toBeVisible();
  await page.locator("#packages").scrollIntoViewIfNeeded();
  await expect(page.locator("#packages-title")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true, effectiveType: "4g" },
      configurable: true,
    }),
  );
  await page.reload();
  await expect(page.locator(".ar-media video").first()).not.toHaveAttribute(
    "src",
  );
});
test("real local API fails safely without providers and routes remain scoped", async ({
  page,
  request,
}) => {
  await page.goto("/services");
  await page.locator("#ar-service").selectOption("carpet-cleaning");
  await fill(page);
  const response = page.waitForResponse((r) => r.url().endsWith("/api/quote"));
  await page.locator(".ar-submit").click();
  expect((await response).status()).toBe(503);
  await expect(page.locator(".ar-form-status")).toContainText("not been sent");
  await expect(page.locator("#ar-name")).toHaveValue("Synthetic QA");
  expect((await request.get("/services")).status()).toBe(200);
  expect((await request.get("/services/carpet-cleaning")).status()).toBe(200);
  expect(
    (
      await request.get("/services/upholstery-cleaning", { maxRedirects: 0 })
    ).status(),
  ).toBe(308);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});
test("film playback, pause, responsive source and restored reduced-motion poster", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/services");
  const video = page.locator(".ar-hero video");
  await expect
    .poll(() =>
      video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0),
    )
    .toBeTruthy();
  await page.getByRole("button", { name: "Pause opening room film" }).click();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.paused))
    .toBeTruthy();
  await page.getByRole("button", { name: "Play opening room film" }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(video).toHaveAttribute(
    "src",
    "/media/restoration/opening-mobile.mp4",
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(video).not.toHaveAttribute("src");
  await expect(video).not.toHaveClass("has-frame");
  await expect(page.locator(".ar-hero picture img")).toBeVisible();
});
test("disclosure layout changes preserve downstream reveal visibility", async ({
  page,
}) => {
  await page.goto("/services");
  await page.locator("#trigger-carpet-cleaning").click();
  await page.locator("#carpet-title").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator(".ar-film-copy")
        .evaluate((e) => getComputedStyle(e).opacity),
    )
    .toBe("1");
  await page.locator("#packages-title").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator(".ar-package-aside")
        .evaluate((e) => getComputedStyle(e).opacity),
    )
    .toBe("1");
});

test("homepage header opens services across mobile and desktop, with clean film controls and quote copy", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Open menu" });
    if (await menu.isVisible()) {
      await menu.click();
      await page.locator("#rs-menu").getByRole("link", { name: "Services", exact: true }).click();
    } else {
      await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Services", exact: true }).click();
    }
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.locator(".ar-film-control").first()).toHaveText("");
    await expect(page.getByRole("button", { name: "Play opening room film" })).toBeVisible();
    await expect(page.locator("#ar-date-help")).toHaveCount(0);
    await expect(page.locator("#ar-date")).not.toHaveAttribute("aria-describedby", /ar-date-help/);
    await noOverflow(page);
  }
});
