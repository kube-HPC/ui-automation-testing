import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../../api/mocks/Algorithms/algorithmPayload";
import {
  expandSection,
  fillImageAlgorithm,
  openAddAlgorithmForm,
  saveAlgorithm,
  setMemoryField,
} from "../../../../helpers/addAlgorithmForm";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("new algorithm resources", async ({ page }) => {
  const algorithmName = generateTestName("newAlgRes");
  const cpuInput = page.getByTestId("add-algorithm-main-cpu-input");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });

    // Section is collapsed by default and shows the template defaults when expanded
    await expect(cpuInput).toBeHidden();
    await expandSection(page, "resources");
    await expect(cpuInput).toHaveValue("1");
    await expect(
      page.getByTestId("add-algorithm-main-memory-number"),
    ).toHaveValue("256");

    await cpuInput.fill("0.5");
    await setMemoryField(page, "add-algorithm-main-memory", 2, "Gi");

    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.cpu).toBe(0.5);
    expect(algorithm.mem).toBe("2Gi");
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
