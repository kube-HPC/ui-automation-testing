import { expect, Page } from "@playwright/test";
import { getNamePrefix, gotoRootSection } from "./global";
import { NamesLeftLink } from "./sideBarLeft";
import { hkGridFindRowByColumnText } from "./tableHkGrid";

/** Source (build) types, matching the `add-algorithm-source-type-*` test ids. */
export type AddAlgorithmSourceType = "gitRepository" | "code" | "image";

/** Collapsible form sections, matching the `add-algorithm-*-collapse` test ids. */
export type AddAlgorithmSection =
  "resources" | "gpu-manager" | "env" | "sidecar" | "advanced";

/** Environment options of the Code / Git "Environment" select. */
export type AddAlgorithmEnvironment = "Node.js" | "Python" | "Java";

/** Path of the zip used for the Code source, relative to the repo root. */
export const ALGORITHM_CODE_ZIP_PATH = "api/mocks/Algorithms/algoTest.zip";

/**
 * Returns the currently open antd select dropdown.
 */
function openDropdown(page: Page) {
  return page.locator(".ant-select-dropdown:visible");
}

/**
 * Opens an antd Select by its test id and picks the option with the exact title.
 * Matching is case-sensitive because memory units differ only by case (M / m).
 *
 * The dropdown may close or move when the form layout shifts (for example when a
 * validation message disappears), so the open + pick is retried until the Select
 * shows the chosen option.
 *
 * @param page - The Playwright page instance.
 * @param testId - The data-testid of the Select.
 * @param optionTitle - The exact option label.
 */
export async function pickSelectOption(
  page: Page,
  testId: string,
  optionTitle: string,
) {
  const select = page.getByTestId(testId);
  const option = openDropdown(page).locator(
    `.ant-select-item-option[title="${optionTitle}"]`,
  );
  await expect(async () => {
    if (!(await option.isVisible())) {
      await select.click({ timeout: 5_000 });
    }
    await option.click({ timeout: 5_000 });
    await expect(select.locator(`[title="${optionTitle}"]`)).toBeVisible({
      timeout: 2_000,
    });
  }).toPass({ timeout: 30_000 });
}

/**
 * Opens the New Algorithm form from the Algorithms screen.
 *
 * @param page - The Playwright page instance.
 */
export async function openAddAlgorithmForm(page: Page) {
  await gotoRootSection(page, NamesLeftLink.ALGORITHMS);
  await page.getByRole("button", { name: "New Algorithm" }).click();
  await expect(page.getByTestId("add-algorithm-main-name-input")).toBeVisible();
}

/**
 * Fills the algorithm name. PREFIX is added so the API helpers can find it.
 *
 * @param page - The Playwright page instance.
 * @param algorithmName - The base algorithm name.
 */
export async function fillAlgorithmName(page: Page, algorithmName: string) {
  await page
    .getByTestId("add-algorithm-main-name-input")
    .fill(getNamePrefix(algorithmName));
}

/**
 * Selects the algorithm source type (Git / File / Docker image).
 *
 * The test id is rendered on the hidden radio input, so its label is clicked.
 *
 * @param page - The Playwright page instance.
 * @param sourceType - The source type to select.
 */
export async function selectSourceType(
  page: Page,
  sourceType: AddAlgorithmSourceType,
) {
  const radio = page.getByTestId(`add-algorithm-source-type-${sourceType}`);
  await radio.locator("xpath=ancestor::label[1]").click();
  await expect(radio).toBeChecked();
}

/**
 * Fills the main fields of an image (Docker image) algorithm.
 *
 * @param page - The Playwright page instance.
 * @param values - Base algorithm name, image and optional description.
 */
export async function fillImageAlgorithm(
  page: Page,
  values: { name: string; image: string; description?: string },
) {
  await fillAlgorithmName(page, values.name);
  if (values.description !== undefined) {
    await page
      .getByTestId("add-algorithm-main-description-input")
      .fill(values.description);
  }
  await selectSourceType(page, "image");
  await page
    .getByTestId("add-algorithm-image-algorithm-image-input")
    .fill(values.image);
}

/**
 * Expands a collapsible form section if it is collapsed.
 *
 * @param page - The Playwright page instance.
 * @param section - The section to expand.
 */
export async function expandSection(page: Page, section: AddAlgorithmSection) {
  const header = page.getByTestId(`add-algorithm-${section}-collapse`);
  if ((await header.getAttribute("aria-expanded")) !== "true") {
    await header.click();
  }
  await expect(header).toHaveAttribute("aria-expanded", "true");
}

/**
 * Sets a memory field (number + unit), for example Memory Usage or Reserved Memory.
 *
 * @param page - The Playwright page instance.
 * @param testId - The MemoryField test id, for example `add-algorithm-main-memory`.
 * @param amount - The numeric part.
 * @param unit - The unit, for example `Mi` or `Gi`.
 */
export async function setMemoryField(
  page: Page,
  testId: string,
  amount: number,
  unit: string,
) {
  await page.getByTestId(`${testId}-number`).fill(String(amount));
  await pickSelectOption(page, `${testId}-unit`, unit);
}

/**
 * Adds a key/value entry to a KeyValueForm list (worker env, algorithm env, sidecar env).
 *
 * @param page - The Playwright page instance.
 * @param testIdPrefix - The KeyValueForm test id prefix.
 * @param index - Zero-based index of the new entry (number of existing entries).
 * @param key - The entry key.
 * @param value - The entry value.
 */
export async function addKeyValue(
  page: Page,
  testIdPrefix: string,
  index: number,
  key: string,
  value: string,
) {
  await page.getByTestId(`${testIdPrefix}-add-button`).click();
  await page.getByTestId(`${testIdPrefix}-key-${index}`).fill(key);
  await page.getByTestId(`${testIdPrefix}-value-${index}`).fill(value);
}

/**
 * Adds a volume mount entry to a VolumeMountsList.
 *
 * @param page - The Playwright page instance.
 * @param testIdPrefix - The VolumeMountsList test id prefix.
 * @param index - Zero-based index of the new entry.
 * @param name - The volume name to mount.
 * @param mountPath - The mount path.
 */
export async function addVolumeMount(
  page: Page,
  testIdPrefix: string,
  index: number,
  name: string,
  mountPath: string,
) {
  await page.getByTestId(`${testIdPrefix}-add-button`).click();
  await page.getByTestId(`${testIdPrefix}-name-${index}`).fill(name);
  await page.getByTestId(`${testIdPrefix}-mount-path-${index}`).fill(mountPath);
}

/**
 * Returns the antd message shown after saving (success or error).
 *
 * @param page - The Playwright page instance.
 * @param type - The message type.
 * @param text - Optional text the message must contain.
 */
export function getAlertMessage(
  page: Page,
  type: "success" | "error",
  text?: string,
) {
  const message = page.locator(`.ant-message-notice-${type}`);
  return text ? message.filter({ hasText: text }) : message;
}

/**
 * Clicks Save and waits for the success message and for the form to close.
 *
 * @param page - The Playwright page instance.
 */
export async function saveAlgorithm(page: Page) {
  await page.getByTestId("add-algorithm-save-button").click();
  await expectAlgorithmFormClosedWithSuccess(page);
}

/**
 * Asserts that the algorithm was applied and the form is closed.
 *
 * @param page - The Playwright page instance.
 */
export async function expectAlgorithmFormClosedWithSuccess(page: Page) {
  await expect(
    getAlertMessage(page, "success", "Algorithm Applied"),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId("add-algorithm-save-button")).toHaveCount(0);
  await expect(
    page.getByTestId("add-algorithm-json-submit-button"),
  ).toHaveCount(0);
}

/**
 * Asserts that after saving a Git / Code algorithm the app opened its Builds tab
 * and a build was created. The build itself is not awaited.
 *
 * @param page - The Playwright page instance.
 */
export async function expectBuildStarted(page: Page) {
  await expect(page.getByRole("tab", { name: "Builds" })).toHaveAttribute(
    "aria-selected",
    "true",
    { timeout: 30_000 },
  );
  await expect(
    page.getByTestId("tableAntd").locator(".ant-table-row").first(),
  ).toBeVisible({ timeout: 60_000 });
}

/**
 * Asserts that an algorithm row is shown in the algorithms table.
 *
 * @param page - The Playwright page instance.
 * @param algorithmName - The base algorithm name (PREFIX is added by the grid helper).
 */
export async function expectAlgorithmInTable(
  page: Page,
  algorithmName: string,
) {
  await gotoRootSection(page, NamesLeftLink.ALGORITHMS);
  const algorithmRow = hkGridFindRowByColumnText(page, "name", algorithmName);
  await expect(algorithmRow.getLocator()).toContainText(
    getNamePrefix(algorithmName),
    { timeout: 60_000 },
  );
}

/**
 * Opens the JSON text editor from the form.
 *
 * @param page - The Playwright page instance.
 */
export async function openAlgorithmTextEditor(page: Page) {
  await page.getByTestId("add-algorithm-text-editor-button").click();
  await expect(
    page.getByTestId("add-algorithm-json-editor").locator(".monaco-editor"),
  ).toBeVisible();
}

/**
 * Returns the text currently rendered in the JSON text editor.
 *
 * Monaco renders spaces as non-breaking spaces, so they are normalized.
 * Only lines inside the viewport are rendered, so assert on top-level fields.
 *
 * @param page - The Playwright page instance.
 */
export async function getAlgorithmTextEditorContent(page: Page) {
  const text = await page
    .getByTestId("add-algorithm-json-editor")
    .locator(".view-lines")
    .innerText();
  return text.replace(/\u00a0/g, " ");
}

/**
 * Replaces the whole content of the JSON text editor.
 *
 * insertText is used instead of typing so Monaco does not auto-close brackets.
 *
 * @param page - The Playwright page instance.
 * @param content - The new editor content.
 */
export async function replaceAlgorithmTextEditorContent(
  page: Page,
  content: string,
) {
  await page
    .getByTestId("add-algorithm-json-editor")
    .locator(".view-lines")
    .click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(content);
  // Monaco may auto-close the first bracket after the cursor, remove it
  await page.keyboard.press("Shift+ControlOrMeta+End");
  await page.keyboard.press("Delete");
}
