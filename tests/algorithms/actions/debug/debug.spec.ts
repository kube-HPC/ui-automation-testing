import { expect, test } from "@playwright/test";
import { createAlgorithm, deleteAlgorithm } from "../../../../api/algorithmApi";
import {
  getSideBarLeftLink,
  NamesLeftLink,
} from "../../../../helpers/sideBarLeft";
import { hkGridFindRowByColumnText } from "../../../../helpers/tableHkGrid";
import { gotoRoot } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("debug algorithm", async ({ page }) => {
  const algorithmName = generateTestName("debugAlgorithm");

  await createAlgorithm(algorithmName);

  try {
    await gotoRoot(page);
    await getSideBarLeftLink(page, NamesLeftLink.ALGORITHMS).click();

    const algorithmRow = hkGridFindRowByColumnText(page, "name", algorithmName);
    await algorithmRow.hkGridGetActionButton("debug").hover();

    const debugPopover = page
      .locator(".ant-popover")
      .filter({ hasText: "Debug Algorithm" });
    await expect(debugPopover).toBeVisible();

    await debugPopover
      .getByRole("textbox", { name: 'ex. {"key": "value"} Or [1,"2' })
      .fill('{"key":"pwdebugtest"}');
    await debugPopover.getByRole("button", { name: "Debug", exact: true }).click();

    await getSideBarLeftLink(page, NamesLeftLink.JOBS).click();

    const jobRow = hkGridFindRowByColumnText(
      page,
      "pipeline.name",
      algorithmName,
    );
    await expect(jobRow.getLocator()).toBeVisible();

    const debugTypeTag = jobRow
      .getLocator()
      .locator('[col-id="pipeline"] .ant-tag')
      .filter({ hasText: /^de$/i });
    await expect(debugTypeTag).toBeVisible();

    await debugTypeTag.hover();
    await expect(page.getByRole("tooltip", { name: "Debug" })).toBeVisible();
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
