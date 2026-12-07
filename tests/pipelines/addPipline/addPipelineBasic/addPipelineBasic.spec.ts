import { expect, test } from "@playwright/test";
import { createAlgorithm, deleteAlgorithm } from "../../../../api/algorithmApi";
import { deletePipeline, getPipeline } from "../../../../api/pipelineApi";
import {
  clickWizardNext,
  expectPipelineInTable,
  fillInitialStep,
  openAddPipelineWizard,
  selectNodeAlgorithm,
  setNodeName,
  submitWizard,
} from "../../../../helpers/addPipelineWizard";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline basic batch", async ({ page }) => {
  const resourceName = generateTestName("addPlBasic");
  const algorithmName = `${resourceName}-alg`;
  const pipelineName = `${resourceName}-pl`;
  const description = "add pipeline basic test";
  const nodeName = "node-a";

  await createAlgorithm(algorithmName);

  try {
    await openAddPipelineWizard(page);

    // Initial step
    await fillInitialStep(page, { name: pipelineName, description });
    await clickWizardNext(page);

    // Nodes step - the template starts with one algorithm node
    await setNodeName(page, 0, nodeName);
    await selectNodeAlgorithm(page, 0, algorithmName);
    await clickWizardNext(page);

    // Options step - keep defaults
    await submitWizard(page);

    // UI: the new pipeline is listed in the pipelines table
    await expectPipelineInTable(page, pipelineName);

    // API: the stored pipeline matches the form and the template defaults
    const pipeline = await getPipeline(pipelineName);
    expect(pipeline.name).toBe(getNamePrefix(pipelineName));
    expect(pipeline.description).toBe(description);
    expect(pipeline.kind).toBe("batch");
    expect(pipeline.nodes).toHaveLength(1);
    expect(pipeline.nodes[0]).toMatchObject({
      nodeName,
      algorithmName: getNamePrefix(algorithmName),
    });
    expect(pipeline.priority).toBe(3);
    expect(pipeline.options).toMatchObject({
      ttl: 3600,
      batchTolerance: 80,
      progressVerbosityLevel: "info",
    });
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
