import { expect, test } from "@playwright/test";
import { deleteAlgorithm } from "../../../../api/algorithmApi";
import {
  createPipelineWithAlgorithm,
  deletePipeline,
  getPipeline,
} from "../../../../api/pipelineApi";
import {
  clickWizardNext,
  expectPipelineInTable,
  fillInitialStep,
  openAddPipelineWizard,
  selectAntMultiOption,
  selectNodeAlgorithm,
  setNodeName,
  submitWizard,
} from "../../../../helpers/addPipelineWizard";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline webhooks and triggers", async ({ page }) => {
  const resourceName = generateTestName("addPlTrig");
  const algorithmName = `${resourceName}-alg`;
  const triggerPipelineName = `${resourceName}-src`;
  const pipelineName = `${resourceName}-pl`;
  const cronPattern = "*/30 * * * *";

  // The source pipeline triggers the new one; its algorithm is reused
  await createPipelineWithAlgorithm(triggerPipelineName, algorithmName);

  try {
    await openAddPipelineWizard(page);

    await fillInitialStep(page, { name: pipelineName });
    await clickWizardNext(page);
    await setNodeName(page, 0, "node-a");
    await selectNodeAlgorithm(page, 0, algorithmName);
    await clickWizardNext(page);

    // Webhooks (the http:// prefix is selected by default)
    await page
      .getByTestId("add-pipeline-options-webhook-progress-input")
      .fill("example.com/progress");
    await page
      .getByTestId("add-pipeline-options-webhook-result-input")
      .fill("example.com/result");

    // Cron trigger
    const cronSwitch = page.getByTestId(
      "add-pipeline-options-triggers-cron-enabled-switch",
    );
    await page
      .getByTestId("add-pipeline-options-triggers-cron-pattern-input")
      .fill(cronPattern);
    await cronSwitch.click();
    await expect(cronSwitch).toHaveAttribute("aria-checked", "true");

    // Pipeline trigger
    await selectAntMultiOption(
      page,
      "add-pipeline-options-triggers-pipelines-select",
      getNamePrefix(triggerPipelineName),
    );

    await submitWizard(page);
    await expectPipelineInTable(page, pipelineName);

    const pipeline = await getPipeline(pipelineName);
    expect(pipeline.webhooks).toEqual({
      progress: "http://example.com/progress",
      result: "http://example.com/result",
    });
    expect(pipeline.triggers).toMatchObject({
      cron: { enabled: true, pattern: cronPattern },
      pipelines: [getNamePrefix(triggerPipelineName)],
    });
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deletePipeline(triggerPipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
