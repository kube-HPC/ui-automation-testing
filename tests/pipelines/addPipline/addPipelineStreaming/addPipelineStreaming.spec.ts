import { expect, test } from "@playwright/test";
import { createAlgorithm, deleteAlgorithm } from "../../../../api/algorithmApi";
import { deletePipeline, getPipeline } from "../../../../api/pipelineApi";
import {
  addNode,
  addStreamingFlow,
  clickWizardNext,
  expectPipelineInTable,
  fillInitialStep,
  goToWizardStep,
  openAddPipelineWizard,
  selectAntOption,
  selectNode,
  selectNodeAlgorithm,
  setNodeKind,
  setNodeName,
  submitWizard,
} from "../../../../helpers/addPipelineWizard";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("add pipeline streaming with flows", async ({ page }) => {
  const resourceName = generateTestName("addPlStream");
  const algorithmName = `${resourceName}-alg`;
  const pipelineName = `${resourceName}-pl`;
  const flowName = "main";
  const flow = "gateway >> node-b";

  await createAlgorithm(algorithmName);

  try {
    await openAddPipelineWizard(page);

    await fillInitialStep(page, { name: pipelineName, kind: "Streaming" });
    await clickWizardNext(page);

    // Streaming pipelines offer Gateway and hide batch-only kinds
    const kindGroup = page.getByTestId("add-pipeline-node-kind-0");
    await expect(kindGroup.getByText("Gateway", { exact: true })).toBeVisible();
    await expect(kindGroup.getByText("Output", { exact: true })).toHaveCount(0);
    await expect(
      kindGroup.getByText("Hyper Params", { exact: true }),
    ).toHaveCount(0);

    // Node 0: gateway
    await setNodeKind(page, 0, "Gateway");
    await setNodeName(page, 0, "gateway");
    await page
      .getByTestId("add-pipeline-nodes-0-gateway-name-input")
      .fill("gw");

    // Node 1: algorithm
    await addNode(page);
    await selectNode(page, 1);
    await setNodeName(page, 1, "node-b");
    await selectNodeAlgorithm(page, 1, algorithmName);

    // Options: one flow, set as the default flow
    await goToWizardStep(page, "options");
    await addStreamingFlow(page, 0, flowName, flow);
    await selectAntOption(
      page,
      "add-pipeline-options-streaming-default-flow-select",
      flowName,
    );

    await submitWizard(page);
    await expectPipelineInTable(page, pipelineName);

    const pipeline = await getPipeline(pipelineName);
    expect(pipeline.kind).toBe("stream");
    expect(pipeline.nodes).toHaveLength(2);
    expect(pipeline.nodes[0]).toMatchObject({
      kind: "gateway",
      nodeName: "gateway",
      spec: { name: "gw" },
    });
    expect(pipeline.nodes[1]).toMatchObject({
      nodeName: "node-b",
      algorithmName: getNamePrefix(algorithmName),
    });
    expect(pipeline.streaming).toMatchObject({
      flows: { [flowName]: flow },
      defaultFlow: flowName,
    });
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
