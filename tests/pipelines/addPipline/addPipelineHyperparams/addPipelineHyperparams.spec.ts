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
  selectHyperParamsObjectivePipeline,
  setNodeKind,
  setNodeName,
  submitWizard,
} from "../../../../helpers/addPipelineWizard";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline hyperparams node", async ({ page }) => {
  const resourceName = generateTestName("addPlHyper");
  const algorithmName = `${resourceName}-alg`;
  const objectivePipelineName = `${resourceName}-obj`;
  const pipelineName = `${resourceName}-pl`;

  await createPipelineWithAlgorithm(objectivePipelineName, algorithmName);

  try {
    await openAddPipelineWizard(page);

    await fillInitialStep(page, { name: pipelineName });
    await clickWizardNext(page);

    // Node 0: Hyper Params tuner for the objective pipeline
    await setNodeKind(page, 0, "Hyper Params");
    await setNodeName(page, 0, "tuner");
    await selectHyperParamsObjectivePipeline(page, 0, objectivePipelineName);
    await page
      .getByTestId("add-pipeline-nodes-0-hyperparams-number-of-trials-input")
      .fill("4");

    // One uniform param between 0 and 1
    await page
      .getByTestId("add-pipeline-nodes-0-hyperparams-add-button")
      .click();
    await page
      .getByTestId("add-pipeline-nodes-0-hyperparams-name-0")
      .fill("lr");
    await page.getByTestId("add-pipeline-nodes-0-hyperparams-low-0").fill("0");
    await page.getByTestId("add-pipeline-nodes-0-hyperparams-high-0").fill("1");
    await clickWizardNext(page);

    await submitWizard(page);
    await expectPipelineInTable(page, pipelineName);

    const pipeline = await getPipeline(pipelineName);
    expect(pipeline.nodes).toHaveLength(1);
    expect(pipeline.nodes[0]).toMatchObject({
      kind: "hyperparamsTuner",
      nodeName: "tuner",
      spec: {
        objectivePipeline: getNamePrefix(objectivePipelineName),
        numberOfTrials: 4,
        hyperParams: [{ name: "lr", suggest: "uniform", low: 0, high: 1 }],
      },
    });
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deletePipeline(objectivePipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
