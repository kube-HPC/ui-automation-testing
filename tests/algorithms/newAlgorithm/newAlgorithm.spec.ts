import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../api/mocks/Algorithms/algorithmPayload";
import {
  expandSection,
  expectAlgorithmInTable,
  fillImageAlgorithm,
  openAddAlgorithmForm,
  saveAlgorithm,
} from "../../../helpers/addAlgorithmForm";
import { getNamePrefix } from "../../../helpers/global";
import { generateTestName } from "../../../helpers/testDataFactory";

test("flow form new algorithm", async ({ page }) => {
  const algorithmName = generateTestName("newAlgorithm");
  const description = "Description test";

  try {
    await openAddAlgorithmForm(page);

    await fillImageAlgorithm(page, {
      name: algorithmName,
      description,
      image: DEFAULT_ALGORITHM_IMAGE,
    });

    await expandSection(page, "resources");
    await page.getByTestId("add-algorithm-main-cpu-input").fill("0.2");

    await saveAlgorithm(page);

    // UI: the new algorithm is listed in the algorithms table
    await expectAlgorithmInTable(page, algorithmName);

    // API: the stored algorithm matches the form
    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm).toMatchObject({
      name: getNamePrefix(algorithmName),
      description,
      algorithmImage: DEFAULT_ALGORITHM_IMAGE,
      cpu: 0.2,
      mem: "256Mi",
      gpu: 0,
      minHotWorkers: 0,
      reservedMemory: "512Mi",
    });
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
