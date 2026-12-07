import { expect, test } from "@playwright/test";
import { createAlgorithm, deleteAlgorithm } from "../../../../api/algorithmApi";
import { deletePipeline, getPipeline } from "../../../../api/pipelineApi";
import {
  addFlowInput,
  addNode,
  addNodeInput,
  clickWizardNext,
  expectPipelineInTable,
  fillInitialStep,
  openAddPipelineWizard,
  selectAntOption,
  selectNode,
  selectNodeAlgorithm,
  setNodeName,
  submitWizard,
} from "../../../../helpers/addPipelineWizard";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline multi node with options", async ({ page }) => {
  const resourceName = generateTestName("addPlMulti");
  const algorithmName = `${resourceName}-alg`;
  const pipelineName = `${resourceName}-pl`;

  await createAlgorithm(algorithmName);

  try {
    await openAddPipelineWizard(page);

    // Initial step with a flow input
    await fillInitialStep(page, { name: pipelineName });
    await addFlowInput(page, 0, "inp", "[1,2]");
    await clickWizardNext(page);

    // Node A reads from the flow input
    await setNodeName(page, 0, "node-a");
    await selectNodeAlgorithm(page, 0, algorithmName);
    await addNodeInput(page, 0, 0, "(@)Output of", "flowInput.inp");

    // Node B reads the output of node A
    await addNode(page);
    await selectNode(page, 1);
    await setNodeName(page, 1, "node-b");
    await selectNodeAlgorithm(page, 1, algorithmName);
    await addNodeInput(page, 1, 0, "(@)Output of", "node-a");
    await clickWizardNext(page);

    // Options step - change advanced options away from the defaults
    await page
      .getByTestId("add-pipeline-options-concurrent-amount-input")
      .fill("5");
    await page
      .getByTestId("add-pipeline-options-reject-on-failure-checkbox")
      .uncheck();
    await page.getByTestId("add-pipeline-options-ttl-input").fill("7200");
    await page.getByTestId("add-pipeline-options-active-ttl-input").fill("600");
    await selectAntOption(
      page,
      "add-pipeline-options-verbosity-select",
      "debug",
    );
    await page.getByTestId("add-pipeline-options-priority-input").fill("1");

    await submitWizard(page);
    await expectPipelineInTable(page, pipelineName);

    const pipeline = await getPipeline(pipelineName);
    expect(pipeline.flowInput).toEqual({ inp: [1, 2] });
    expect(pipeline.nodes).toHaveLength(2);
    expect(pipeline.nodes[0]).toMatchObject({
      nodeName: "node-a",
      algorithmName: getNamePrefix(algorithmName),
      input: ["@flowInput.inp"],
    });
    expect(pipeline.nodes[1]).toMatchObject({
      nodeName: "node-b",
      algorithmName: getNamePrefix(algorithmName),
      input: ["@node-a"],
    });
    expect(pipeline.priority).toBe(1);
    expect(pipeline.options).toMatchObject({
      ttl: 7200,
      activeTtl: 600,
      progressVerbosityLevel: "debug",
      concurrentPipelines: { amount: 5, rejectOnFailure: false },
    });
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
