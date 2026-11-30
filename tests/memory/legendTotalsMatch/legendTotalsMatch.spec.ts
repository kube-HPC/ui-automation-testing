import { expect, Page, test } from "@playwright/test";
import {
  getSideBarLeftLink,
  NamesLeftLink,
} from "../../../helpers/sideBarLeft";
import { gotoRoot } from "../../../helpers/global";

const CHART = "mem-chart";
const KEYS_BY_PRIORITY = ["reserved", "free", "other"];

const formatPieValue = (value: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

async function pickLegendKey(page: Page): Promise<string> {
  for (const key of KEYS_BY_PRIORITY) {
    if ((await page.getByTestId(`${CHART}-legend-item-${key}`).count()) > 0) {
      return key;
    }
  }
  throw new Error(`None of ${KEYS_BY_PRIORITY.join(", ")} found in Memory legend`);
}

test("memory legend totals match bars and pie", async ({ page }) => {
  await gotoRoot(page);

  const memoryLink = getSideBarLeftLink(page, NamesLeftLink.MEMORY_AND_STORAGE);
  if (await memoryLink.isHidden()) {
    await getSideBarLeftLink(page, NamesLeftLink.OBSERVABILITY).click();
  }
  await expect(memoryLink).toBeVisible();
  await memoryLink.click();

  await expect(
    page
      .getByTestId(`${CHART}-legend`)
      .locator(`[data-testid^="${CHART}-legend-item-"]`)
      .first(),
  ).toBeVisible();

  const key = await pickLegendKey(page);

  const legendText = (
    (await page.getByTestId(`${CHART}-legend-total-${key}`).textContent()) ?? ""
  ).trim();

  const barValues = await page
    .getByTestId(`${CHART}-bars`)
    .locator(`g[data-key="${key}"]`)
    .evaluateAll((nodes) =>
      nodes.map((n) => parseFloat(n.getAttribute("data-value") || "0")),
    );
  expect(barValues.length).toBeGreaterThan(0);
  const barsTotal = barValues.reduce((acc, v) => acc + v, 0);
  expect(barsTotal.toFixed(2)).toBe(legendText);

  const pieValue = formatPieValue(barsTotal);
  const pieLabel = page
    .getByTestId(`${CHART}-pie-chart`)
    .locator("svg text")
    .getByText(pieValue, { exact: true })
    .first();
  await expect(pieLabel).toBeVisible();

  // Arc labels sit on top of their slice, so hovering one shows that slice's tooltip
  await pieLabel.hover({ force: true });
  await expect(page.getByRole("tooltip")).toContainText(`${key}: ${pieValue}`);
});
