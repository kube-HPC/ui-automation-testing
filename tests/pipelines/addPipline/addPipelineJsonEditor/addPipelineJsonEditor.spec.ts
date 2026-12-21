import { expect, test } from "@playwright/test";
import { createAlgorithm, deleteAlgorithm } from "../../../../api/algorithmApi";
import { deletePipeline, getPipeline } from "../../../../api/pipelineApi";
import {
  clickWizardNext,
  expectWizardClosedWithSuccess,
  fillInitialStep,
  getTextEditorContent,
  goToWizardStep,
  openAddPipelineWizard,
  openTextEditor,
  replaceTextEditorContent,
  selectNodeAlgorithm,
  setNodeName,
} from "../../../../helpers/addPipelineWizard";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline json editor sync", async ({ page }) => {
  const resourceName = generateTestName("addPlJson");
  const algorithmName = `${resourceName}-alg`;
  const pipelineName = `${resourceName}-pl`;
  const wizardDescription = "from wizard";
  const editorDescription = "from json editor";

  const backToWizardButton = page.getByTestId(
    "add-pipeline-editor-back-to-wizard-button",
  );
  const descriptionInput = page.getByTestId(
    "add-pipeline-initial-description-input",
  );

  // Valid pipeline JSON written directly in the editor
  const editorPipeline = {
    name: getNamePrefix(pipelineName),
    description: editorDescription,
    kind: "batch",
    nodes: [
      {
        kind: "algorithm",
        nodeName: "node-a",
        algorithmName: getNamePrefix(algorithmName),
        input: [],
      },
    ],
    priority: 2,
  };

  await createAlgorithm(algorithmName);

  try {
    await openAddPipelineWizard(page);

    // Wizard -> editor: the JSON reflects the wizard values
    await fillInitialStep(page, {
      name: pipelineName,
      description: wizardDescription,
    });
    await clickWizardNext(page);
    await setNodeName(page, 0, "node-a");
    await selectNodeAlgorithm(page, 0, algorithmName);
    await openTextEditor(page);
    // Monaco renders lines asynchronously after the editor becomes visible
    await expect
      .poll(() => getTextEditorContent(page))
      .toContain(`"name": "${getNamePrefix(pipelineName)}"`);
    await expect
      .poll(() => getTextEditorContent(page))
      .toContain(`"description": "${wizardDescription}"`);

    // Invalid JSON: Back to wizard is ignored and the editor stays open
    await replaceTextEditorContent(page, "{ invalid json");
    await backToWizardButton.click();
    await expect(backToWizardButton).toBeVisible();
    await expect(
      page.getByTestId("add-pipeline-wizard-next-button"),
    ).toHaveCount(0);

    // Editor -> wizard: valid JSON is applied to the wizard fields
    await replaceTextEditorContent(
      page,
      JSON.stringify(editorPipeline, null, 2),
    );
    await backToWizardButton.click();
    await goToWizardStep(page, "initial");
    await expect(descriptionInput).toHaveValue(editorDescription);

    // Submit from the editor
    await openTextEditor(page);
    await expect
      .poll(() => getTextEditorContent(page))
      .toContain(`"description": "${editorDescription}"`);
    await page.getByTestId("add-pipeline-editor-submit-button").click();
    await expectWizardClosedWithSuccess(page);

    const pipeline = await getPipeline(pipelineName);
    expect(pipeline.description).toBe(editorDescription);
    expect(pipeline.priority).toBe(2);
    expect(pipeline.nodes[0]).toMatchObject({
      nodeName: "node-a",
      algorithmName: getNamePrefix(algorithmName),
    });
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
