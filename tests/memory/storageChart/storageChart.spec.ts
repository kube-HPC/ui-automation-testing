import { expect, test } from "@playwright/test";
import {
  getSideBarLeftLink,
  NamesLeftLink,
} from "../../../helpers/sideBarLeft";
import { gotoRoot } from "../../../helpers/global";

test("storage chart exists and has data", async ({ page }) => {
  await gotoRoot(page);

  const memoryLink = getSideBarLeftLink(page, NamesLeftLink.MEMORY_AND_STORAGE);
  if (await memoryLink.isHidden()) {
    await getSideBarLeftLink(page, NamesLeftLink.OBSERVABILITY).click();
  }
  await expect(memoryLink).toBeVisible();
  await memoryLink.click();

  // Storage is in a Collapsible; expand it by clicking the chevron icon
  const storageSection = page.getByTestId("storage-section");
  const collapsibleButton = page.getByTestId("collapsible-storage-section");

  // If Storage section is not visible, click the collapse button to expand
  try {
    await storageSection.waitFor({ state: "visible", timeout: 1000 });
  } catch {
    await collapsibleButton.click();
    await storageSection.waitFor({ state: "visible", timeout: 5000 });
  }

  await expect(storageSection).toBeVisible();

  // Verify storage data exists and is not empty
  const totalValue = await page
    .getByTestId("storage-total-value")
    .textContent();
  expect(totalValue).toBeTruthy();
  expect(totalValue).not.toBe("0 B");

  // Verify pie chart is rendered
  const storageChart = page.getByTestId("storage-pie");
  await expect(storageChart.locator("svg")).toBeVisible();
});
