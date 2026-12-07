import { expect, test } from "@playwright/test";
import { deletePipeline, pipelineExists } from "../../../../api/pipelineApi";
import {
  fillInitialStep,
  getSubmitErrorMessage,
  goToWizardStep,
  openAddPipelineWizard,
  setNodeName,
} from "../../../../helpers/addPipelineWizard";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline validation errors", async ({ page }) => {
  const pipelineName = `${generateTestName("addPlValid")}-pl`;
  const nameInput = page.getByTestId("add-pipeline-initial-name-input");
  const submitButton = page.getByTestId("add-pipeline-wizard-submit-button");

  try {
    await openAddPipelineWizard(page);

    // 1. Submit without a name: the server rejects it and the wizard stays open
    await goToWizardStep(page, "options");
    await submitButton.click();
    await expect(
      getSubmitErrorMessage(page, "required property 'name'"),
    ).toBeVisible();
    await expect(submitButton).toBeVisible();

    // 2. Clearing a typed name shows the required field error
    await goToWizardStep(page, "initial");
    await nameInput.fill("temp");
    await nameInput.fill("");
    await expect(page.getByText("Pipeline name is required")).toBeVisible();

    // 3. Node name longer than 32 characters shows a field error
    await fillInitialStep(page, { name: pipelineName });
    await goToWizardStep(page, "nodes");
    await setNodeName(page, 0, "n".repeat(33));
    await expect(
      page.getByText("Node Name has to be shorter than 32 characters"),
    ).toBeVisible();

    // 4. Node without an algorithm: the server rejects it, nothing is created
    await setNodeName(page, 0, "node-a");
    await goToWizardStep(page, "options");
    await submitButton.click();
    await expect(
      getSubmitErrorMessage(page, "please provide algorithm name"),
    ).toBeVisible();
    await expect(submitButton).toBeVisible();
    expect(await pipelineExists(pipelineName)).toBe(false);
  } finally {
    // Only needed if a regression lets the invalid pipeline be created
    await deletePipeline(pipelineName).catch(() => undefined);
  }
});
