import { expect, test } from "@playwright/test";
import { createAlgorithm, deleteAlgorithm } from "../../../../api/algorithmApi";
import {
  getSideBarLeftLink,
  NamesLeftLink,
} from "../../../../helpers/sideBarLeft";
import { hkGridFindRowByColumnText } from "../../../../helpers/tableHkGrid";
import { gotoRoot, gotoRootSection } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("debug algorithm", async ({ page }) => {
  const algorithmName = generateTestName("debugAlgorithm");
  let debugRequested = false;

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
    debugRequested = true;
    await debugPopover
      .getByRole("button", { name: "Debug", exact: true })
      .click();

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

    //
  } finally {
    try {
      if (debugRequested) {
        await gotoRootSection(page, NamesLeftLink.JOBS);
        const jobRow = hkGridFindRowByColumnText(
          page,
          "pipeline.name",
          algorithmName,
        );
        await expect(jobRow.getLocator()).toBeVisible();
        await jobRow.getLocator().hover();
        const stopButton = jobRow.hkGridGetActionButton("stop");
        if (await stopButton.isEnabled()) {
          await stopButton.click();
        }
        await expect(jobRow.getLocator()).toContainText(
          /completed|failed|stopped/i,
        );
      }
    } finally {
      await deleteAlgorithm(algorithmName).catch(console.error);
    }
  }
});
