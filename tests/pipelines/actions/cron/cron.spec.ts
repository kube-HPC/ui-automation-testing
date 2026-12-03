import { expect, Locator, Page, test } from "@playwright/test";
import { deleteAlgorithm } from "../../../../api/algorithmApi";
import {
  createPipelineWithAlgorithm,
  deletePipeline,
} from "../../../../api/pipelineApi";
import { gotoRootSection } from "../../../../helpers/global";
import { NamesLeftLink } from "../../../../helpers/sideBarLeft";
import { hkGridFindRowByColumnText } from "../../../../helpers/tableHkGrid";
import { generateTestName } from "../../../../helpers/testDataFactory";

const DEFAULT_CRON = "0 * * * *";
const UPDATED_CRON = "*/5 * * * *";
// minute hour month-day month week-day, built from the selects below
const SELECTS_CRON = "30 10 15 1 1";

/**
 * Picks an option in a react-js-cron (antd) select and closes its dropdown.
 * Option titles are matched exactly so "1" does not match "10".
 */
async function pickCronOption(
  page: Page,
  modal: Locator,
  select: Locator,
  optionTitle: string,
) {
  const openDropdown = page.locator(".ant-select-dropdown:visible");

  await select.click();
  await openDropdown
    .locator(`.ant-select-item-option[title="${optionTitle}"]`)
    .click();
  // Clicking the title closes multi-selects without pressing Escape,
  // which would also close the modal.
  await modal.getByTestId("cron-wizard-title").click();
  await expect(openDropdown).toHaveCount(0);
}

test("pipeline cron toggle and schedule wizard", async ({ page }) => {
  const resourceName = generateTestName("cronPipeline");
  const algorithmName = `${resourceName}algorithm`;
  const pipelineName = `${resourceName}pipeline`;

  await createPipelineWithAlgorithm(pipelineName, algorithmName);

  try {
    await gotoRootSection(page, NamesLeftLink.PIPELINES);

    const pipelineRow = hkGridFindRowByColumnText(page, "name", pipelineName);
    await expect(pipelineRow.getLocator()).toBeVisible();

    const cronCell = pipelineRow.getLocator().getByTestId("pipeline-cron-cell");
    const rowToggle = cronCell.getByTestId("pipeline-cron-toggle");
    const editCronIcon = cronCell.getByTestId("pipeline-cron-edit");

    // Toggle in the table: created disabled -> on -> off
    await expect(rowToggle).toHaveAttribute("aria-checked", "false");
    await expect(cronCell.getByTestId("pipeline-cron-pattern")).toHaveText(
      `Cron ${DEFAULT_CRON}`,
    );

    await rowToggle.click();
    await expect(rowToggle).toHaveAttribute("aria-checked", "true");
    await expect(cronCell.getByTestId("pipeline-cron-next")).toBeVisible();

    await rowToggle.click();
    await expect(rowToggle).toHaveAttribute("aria-checked", "false");
    await expect(cronCell.getByTestId("pipeline-cron-pattern")).toBeVisible();

    // Edit cron icon opens the wizard and turns cron on
    const modal = page.getByTestId("cron-wizard-modal");
    const modalToggle = modal.getByTestId("cron-wizard-toggle");
    const cronInput = modal.getByTestId("cron-wizard-input");

    await editCronIcon.click();
    await expect(modal).toBeVisible();
    await expect(modal.getByTestId("cron-wizard-title")).toHaveText(
      /Schedule Wizard/,
    );
    await expect(modal.getByTestId("cron-wizard-builder")).toBeVisible();
    await expect(cronInput).toHaveValue(DEFAULT_CRON);
    await expect(modalToggle).toHaveAttribute("aria-checked", "true");
    await expect(rowToggle).toHaveAttribute("aria-checked", "true");

    // Toggle inside the modal is synced with the table toggle
    await modalToggle.click();
    await expect(modalToggle).toHaveAttribute("aria-checked", "false");
    await expect(rowToggle).toHaveAttribute("aria-checked", "false");

    await modalToggle.click();
    await expect(modalToggle).toHaveAttribute("aria-checked", "true");
    await expect(rowToggle).toHaveAttribute("aria-checked", "true");

    // Invalid expression shows an error; Cancel closes without saving
    await cronInput.fill("invalid cron");
    await expect(modal.getByTestId("cron-wizard-error")).toBeVisible();
    await modal.getByTestId("cron-wizard-cancel").click();
    await expect(modal).toBeHidden();

    // X closes the modal
    await editCronIcon.click();
    await expect(modal).toBeVisible();
    await modal.getByTestId("cron-wizard-close").click();
    await expect(modal).toBeHidden();

    // OK saves a new expression
    await editCronIcon.click();
    await expect(modal).toBeVisible();
    await cronInput.fill(UPDATED_CRON);
    await expect(modal.getByTestId("cron-wizard-error")).toBeHidden();
    await modal.getByTestId("cron-wizard-ok").click();
    await expect(modal).toBeHidden();

    // After reload, the cron is still enabled with the saved expression
    await page.reload({ waitUntil: "domcontentloaded" });
    const reloadedCell = hkGridFindRowByColumnText(page, "name", pipelineName)
      .getLocator()
      .getByTestId("pipeline-cron-cell");
    const reloadedToggle = reloadedCell.getByTestId("pipeline-cron-toggle");
    await expect(reloadedToggle).toHaveAttribute("aria-checked", "true");

    await reloadedToggle.click();
    await expect(reloadedToggle).toHaveAttribute("aria-checked", "false");
    await expect(reloadedCell.getByTestId("pipeline-cron-pattern")).toHaveText(
      `Cron ${UPDATED_CRON}`,
    );

    // Schedule selects: "year" period reveals all field selects
    await reloadedCell.getByTestId("pipeline-cron-edit").click();
    await expect(modal).toBeVisible();
    await expect(cronInput).toHaveValue(UPDATED_CRON);

    const periodSelect = modal.getByTestId("select-period");
    const monthsSelect = modal.getByTestId("custom-select-months");
    const monthDaysSelect = modal.getByTestId("custom-select-month-days");
    const weekDaysSelect = modal.getByTestId("custom-select-week-days");
    const hoursSelect = modal.getByTestId("custom-select-hours");
    const minutesSelect = modal.getByTestId("custom-select-minutes");

    await expect(periodSelect).toBeVisible();
    // Reset every field to "*" so each pick below yields a single value
    await modal
      .getByTestId("cron-wizard-builder")
      .getByRole("button", { name: "Clear" })
      .click();
    await expect(cronInput).toHaveValue("* * * * *");

    await pickCronOption(page, modal, periodSelect, "year");
    await expect(periodSelect).toContainText("year");

    for (const select of [
      monthsSelect,
      monthDaysSelect,
      weekDaysSelect,
      hoursSelect,
      minutesSelect,
    ]) {
      await expect(select).toBeVisible();
    }

    await pickCronOption(page, modal, monthsSelect, "January");
    await pickCronOption(page, modal, monthDaysSelect, "15");
    await pickCronOption(page, modal, weekDaysSelect, "Monday");
    await pickCronOption(page, modal, hoursSelect, "10");
    await pickCronOption(page, modal, minutesSelect, "30");

    await expect(cronInput).toHaveValue(SELECTS_CRON);
    await expect(modal.getByTestId("cron-wizard-error")).toBeHidden();

    await modal.getByTestId("cron-wizard-ok").click();
    await expect(modal).toBeHidden();

    // Reload and verify the expression built from the selects was saved
    await page.reload({ waitUntil: "domcontentloaded" });
    const selectsCell = hkGridFindRowByColumnText(page, "name", pipelineName)
      .getLocator()
      .getByTestId("pipeline-cron-cell");
    const selectsToggle = selectsCell.getByTestId("pipeline-cron-toggle");
    await expect(selectsToggle).toHaveAttribute("aria-checked", "true");

    await selectsToggle.click();
    await expect(selectsToggle).toHaveAttribute("aria-checked", "false");
    await expect(selectsCell.getByTestId("pipeline-cron-pattern")).toHaveText(
      `Cron ${SELECTS_CRON}`,
    );
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
