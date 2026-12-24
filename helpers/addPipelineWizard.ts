import { expect, Locator, Page } from "@playwright/test";
import { getNamePrefix, gotoRootSection } from "./global";
import { NamesLeftLink } from "./sideBarLeft";
import { hkGridFindRowByColumnText } from "./tableHkGrid";

/** Wizard step keys, matching the `add-pipeline-wizard-step-*` test ids. */
export type AddPipelineStep = "initial" | "nodes" | "options";

/** Node kinds, matching the radio button labels in the Nodes step. */
export type AddPipelineNodeKind =
  "Algorithm" | "Gateway" | "Output" | "Hyper Params" | "DataSource";

/** Modes of a node input, matching the select before the input value. */
export type AddPipelineNodeInputMode =
  "Value" | "(@)Output of" | "(#@)Multi output of" | "(#) Multi Value";

/**
 * Returns the currently open antd select / autocomplete dropdown.
 */
function openDropdown(page: Page) {
  return page.locator(".ant-select-dropdown:visible");
}

/**
 * Escapes a string so it can be used inside a RegExp.
 */
function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Picks an option by its exact text from the currently open antd dropdown.
 * Matching is by text (not title) because some options render a custom label.
 */
async function pickDropdownOption(page: Page, optionText: string) {
  const option = openDropdown(page)
    .locator(".ant-select-item-option")
    .filter({
      hasText: new RegExp(`^\\s*${escapeRegExp(optionText)}\\s*$`, "i"),
    });
  await option.click();
  await expect(openDropdown(page)).toHaveCount(0);
}

/**
 * Opens the Add Pipeline wizard from the Pipelines screen and clears any saved draft.
 *
 * The wizard keeps a draft in localStorage, so it is reset first to start
 * every test from the default template.
 *
 * @param page - The Playwright page instance.
 */
export async function openAddPipelineWizard(page: Page) {
  await gotoRootSection(page, NamesLeftLink.PIPELINES);
  await page.getByRole("button", { name: "New Pipeline" }).click();

  await expect(
    page.getByTestId("add-pipeline-wizard-next-button"),
  ).toBeVisible();
  await page.getByTestId("add-pipeline-wizard-reset-button").click();
  await expect(page.getByTestId("add-pipeline-initial-name-input")).toHaveValue(
    "",
  );
}

/**
 * Jumps directly to a wizard step by clicking its title.
 *
 * @param page - The Playwright page instance.
 * @param step - The step to open.
 */
export async function goToWizardStep(page: Page, step: AddPipelineStep) {
  await page.getByTestId(`add-pipeline-wizard-step-${step}`).click();
}

/**
 * Clicks the wizard Next button.
 *
 * @param page - The Playwright page instance.
 */
export async function clickWizardNext(page: Page) {
  await page.getByTestId("add-pipeline-wizard-next-button").click();
}

/**
 * Fills the Initial step of the wizard.
 *
 * The pipeline name is prefixed with PREFIX so API helpers
 * (getPipeline / deletePipeline) can find the created pipeline.
 *
 * @param page - The Playwright page instance.
 * @param values - Base pipeline name, optional description and kind.
 */
export async function fillInitialStep(
  page: Page,
  values: { name: string; description?: string; kind?: "Batch" | "Streaming" },
) {
  await goToWizardStep(page, "initial");
  await page
    .getByTestId("add-pipeline-initial-name-input")
    .fill(getNamePrefix(values.name));

  if (values.description !== undefined) {
    await page
      .getByTestId("add-pipeline-initial-description-input")
      .fill(values.description);
  }

  if (values.kind) {
    await page
      .getByTestId("add-pipeline-initial-kind-radio-group")
      .getByText(values.kind, { exact: true })
      .click();
  }
}

/**
 * Adds a flow input entry in the Initial step.
 *
 * @param page - The Playwright page instance.
 * @param index - Zero-based index of the new entry (number of existing entries).
 * @param key - The flow input key.
 * @param value - The raw JSON value, for example `[1,2]` or `"text"`.
 */
export async function addFlowInput(
  page: Page,
  index: number,
  key: string,
  value: string,
) {
  const prefix = "add-pipeline-initial-flow-input";
  await page.getByTestId(`${prefix}-add-button`).click();
  await page.getByTestId(`${prefix}-key-${index}`).fill(key);
  await page.getByTestId(`${prefix}-value-${index}`).fill(value);
}

/**
 * Clicks "Add Node" in the Nodes step. The new node gets the next node id.
 *
 * @param page - The Playwright page instance.
 */
export async function addNode(page: Page) {
  await page.getByTestId("add-pipeline-nodes-add-button").click();
}

/**
 * Selects a node from the nodes list in the Nodes step.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id (index in the pipeline nodes array).
 */
export async function selectNode(page: Page, nodeId: number) {
  // The test id is on antd's hidden radio input, so click its visible label
  await page
    .getByTestId(`add-pipeline-nodes-list-item-${nodeId}`)
    .locator("xpath=ancestor::label[1]")
    .click();
}

/**
 * Sets the kind of a node.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id.
 * @param kind - The kind label as shown in the UI.
 */
export async function setNodeKind(
  page: Page,
  nodeId: number,
  kind: AddPipelineNodeKind,
) {
  await page
    .getByTestId(`add-pipeline-node-kind-${nodeId}`)
    .getByText(kind, { exact: true })
    .click();
}

/**
 * Sets the name of a node.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id.
 * @param nodeName - The node name.
 */
export async function setNodeName(
  page: Page,
  nodeId: number,
  nodeName: string,
) {
  await page.getByTestId(`add-pipeline-node-name-${nodeId}`).fill(nodeName);
}

/**
 * Types into an antd AutoComplete and picks the option with the exact value.
 *
 * Resources created through the API may take a moment to reach the
 * dashboard lists, so typing is retried until the option appears.
 *
 * @param page - The Playwright page instance.
 * @param testId - The data-testid of the AutoComplete.
 * @param value - The exact option value to pick.
 */
async function pickAutocompleteOption(
  page: Page,
  testId: string,
  value: string,
) {
  const input = page.getByTestId(testId).locator("input");
  const option = openDropdown(page).locator(
    `.ant-select-item-option[title="${value}"]`,
  );

  // Inner actions are bounded so a disabled input (list not loaded yet) is retried
  await expect(async () => {
    await input.fill("", { timeout: 5_000 });
    await input.fill(value, { timeout: 5_000 });
    await expect(option).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });

  await option.click();
  await expect(input).toHaveValue(value);
}

/**
 * Picks an algorithm for an algorithm node from the autocomplete.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id.
 * @param algorithmName - The base algorithm name (PREFIX is added automatically).
 */
export async function selectNodeAlgorithm(
  page: Page,
  nodeId: number,
  algorithmName: string,
) {
  await pickAutocompleteOption(
    page,
    `add-pipeline-nodes-${nodeId}-algorithm-name-autocomplete`,
    getNamePrefix(algorithmName),
  );
}

/**
 * Picks the objective pipeline of a Hyper Params node from the autocomplete.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id.
 * @param pipelineName - The base pipeline name (PREFIX is added automatically).
 */
export async function selectHyperParamsObjectivePipeline(
  page: Page,
  nodeId: number,
  pipelineName: string,
) {
  await pickAutocompleteOption(
    page,
    `add-pipeline-nodes-${nodeId}-hyperparams-objective-pipeline-autocomplete`,
    getNamePrefix(pipelineName),
  );
}

/**
 * Returns the input element of a node input row.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id.
 * @param inputIndex - Zero-based index of the input row.
 */
export function getNodeInput(page: Page, nodeId: number, inputIndex: number) {
  return page.getByTestId(
    `add-pipeline-node-${nodeId}-input-value-${inputIndex}`,
  );
}

/**
 * Adds an input row to a node and fills it.
 *
 * @param page - The Playwright page instance.
 * @param nodeId - The node id.
 * @param inputIndex - Zero-based index of the new input row.
 * @param mode - The input mode shown in the select before the value.
 * @param value - The value without the mode sign, for example `nodeA` or `[1,2]`.
 */
export async function addNodeInput(
  page: Page,
  nodeId: number,
  inputIndex: number,
  mode: AddPipelineNodeInputMode,
  value: string,
) {
  await page
    .getByTestId(`add-pipeline-node-${nodeId}-input-add-button`)
    .click();
  const input = getNodeInput(page, nodeId, inputIndex);
  await expect(input).toBeVisible();

  if (mode !== "Value") {
    const modeSelect: Locator = input
      .locator("xpath=ancestor::*[.//*[contains(@class,'ant-select')]][1]")
      .locator(".ant-select")
      .first();
    await modeSelect.click();
    await pickDropdownOption(page, mode);
  }

  await input.fill(value);
}

/**
 * Picks an option by its text from an antd single select identified by test id.
 *
 * @param page - The Playwright page instance.
 * @param testId - The data-testid of the select.
 * @param optionText - The exact option text (case-insensitive).
 */
export async function selectAntOption(
  page: Page,
  testId: string,
  optionText: string,
) {
  await page.getByTestId(testId).click();
  await pickDropdownOption(page, optionText);
}

/**
 * Searches and picks an option in an antd multiple select, then closes its dropdown.
 *
 * The option is searched first because long lists are virtualized.
 * The dropdown is closed by clicking the JSON preview (not Escape),
 * because Escape could close the wizard drawer.
 *
 * @param page - The Playwright page instance.
 * @param testId - The data-testid of the select.
 * @param optionText - The exact option text (case-insensitive).
 */
export async function selectAntMultiOption(
  page: Page,
  testId: string,
  optionText: string,
) {
  const select = page.getByTestId(testId);
  const searchInput = select.locator("input");
  const option = openDropdown(page)
    .locator(".ant-select-item-option")
    .filter({
      hasText: new RegExp(`^\\s*${escapeRegExp(optionText)}\\s*$`, "i"),
    });

  // Resources created through the API may take a moment to reach the list
  await expect(async () => {
    await select.click({ timeout: 5_000 });
    await searchInput.fill("", { timeout: 5_000 });
    await searchInput.fill(optionText, { timeout: 5_000 });
    await expect(option).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 60_000 });

  await option.click();
  await page.getByTestId("add-pipeline-wizard-json-preview").click();
  await expect(openDropdown(page)).toHaveCount(0);
}

/**
 * Clicks Submit on the last wizard step and waits for the success message
 * and the wizard to close.
 *
 * @param page - The Playwright page instance.
 */
export async function submitWizard(page: Page) {
  await goToWizardStep(page, "options");
  await page.getByTestId("add-pipeline-wizard-submit-button").click();
  await expectWizardClosedWithSuccess(page);
}

/**
 * Asserts that a submit succeeded: success message shown and the wizard closed.
 *
 * @param page - The Playwright page instance.
 */
export async function expectWizardClosedWithSuccess(page: Page) {
  await expect(page.locator(".ant-message-notice-success")).toBeVisible();
  await expect(page.getByTestId("add-pipeline-wizard-next-button")).toHaveCount(
    0,
  );
  await expect(
    page.getByTestId("add-pipeline-wizard-submit-button"),
  ).toHaveCount(0);
}

/**
 * Returns the error message shown after a failed submit.
 *
 * @param page - The Playwright page instance.
 * @param text - Optional text the message should contain.
 */
export function getSubmitErrorMessage(page: Page, text?: string) {
  const message = page.locator(".ant-message-notice-error");
  return text ? message.filter({ hasText: text }) : message;
}

/**
 * Opens the JSON text editor from the wizard.
 *
 * @param page - The Playwright page instance.
 */
export async function openTextEditor(page: Page) {
  await page.getByTestId("add-pipeline-wizard-text-editor-button").click();
  await expect(
    page.getByTestId("add-pipeline-editor-json").locator(".monaco-editor"),
  ).toBeVisible();
}

/**
 * Returns the text currently rendered in the JSON text editor.
 *
 * Monaco renders spaces as non-breaking spaces, so they are normalized.
 *
 * @param page - The Playwright page instance.
 */
export async function getTextEditorContent(page: Page) {
  const text = await page
    .getByTestId("add-pipeline-editor-json")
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
export async function replaceTextEditorContent(page: Page, content: string) {
  await page
    .getByTestId("add-pipeline-editor-json")
    .locator(".view-lines")
    .click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  await page.keyboard.insertText(content);
  // Monaco may auto-close the first bracket after the cursor, remove it
  await page.keyboard.press("Shift+ControlOrMeta+End");
  await page.keyboard.press("Delete");
}

/**
 * Adds a streaming flow in the Options step of a streaming pipeline.
 *
 * The app expands a new flow with a short delay and sometimes leaves it
 * collapsed (or collapses it again later), so the flow header is clicked
 * whenever a field is hidden right before it is filled.
 *
 * @param page - The Playwright page instance.
 * @param index - Zero-based index of the new flow (number of existing flows).
 * @param flowName - The flow name.
 * @param flow - The flow definition, for example `a >> b`.
 */
export async function addStreamingFlow(
  page: Page,
  index: number,
  flowName: string,
  flow: string,
) {
  const prefix = "add-pipeline-options-streaming-flows";
  const keyInput = page.getByTestId(`${prefix}-key-${index}`);
  const valueInput = page.getByTestId(`${prefix}-value-${index}`);
  const flowHeader = page
    .getByTestId(`${prefix}-remove-${index}`)
    .locator("xpath=ancestor::*[contains(@class,'ant-collapse-header')][1]");

  // The delayed auto-expand can toggle the panel closed after it was opened,
  // so every field is re-checked (and re-expanded) right before it is filled.
  const fillInExpandedFlow = async (input: Locator, value: string) => {
    await expect(async () => {
      if (!(await input.isVisible())) {
        await flowHeader.click({ timeout: 5_000 });
      }
      await input.fill(value, { timeout: 2_000 });
      await expect(input).toHaveValue(value, { timeout: 1_000 });
    }).toPass({ timeout: 20_000 });
  };

  await page.getByTestId(`${prefix}-add-button`).click();
  await fillInExpandedFlow(keyInput, flowName);
  await fillInExpandedFlow(valueInput, flow);
}

/**
 * Asserts that a pipeline row is shown in the pipelines table.
 *
 * The table refreshes with a delay after a new pipeline is stored,
 * so a longer timeout than the default expect timeout is used.
 *
 * @param page - The Playwright page instance.
 * @param pipelineName - The base pipeline name (PREFIX is added by the grid helper).
 */
export async function expectPipelineInTable(page: Page, pipelineName: string) {
  const pipelineRow = hkGridFindRowByColumnText(page, "name", pipelineName);
  await expect(pipelineRow.getLocator()).toBeVisible({ timeout: 60_000 });
}
