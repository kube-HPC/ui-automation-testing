import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../../api/mocks/Algorithms/algorithmPayload";
import {
  expandSection,
  fillImageAlgorithm,
  openAddAlgorithmForm,
  pickSelectOption,
  saveAlgorithm,
  setMemoryField,
} from "../../../../helpers/addAlgorithmForm";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("new algorithm advanced options", async ({ page }) => {
  const algorithmName = generateTestName("newAlgAdvanced");
  const workersInput = page.getByTestId("add-algorithm-main-workers-input");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await expandSection(page, "advanced");

    // Defaults from the form template
    await expect(
      page.getByTestId("add-algorithm-main-reserve-memory-number"),
    ).toHaveValue("512");
    await expect(workersInput).toHaveValue("0");

    await setMemoryField(page, "add-algorithm-main-reserve-memory", 1, "Gi");
    await workersInput.fill("2");
    await pickSelectOption(page, "add-algorithm-main-options-select", "Binary");
    await page.keyboard.press("Escape");

    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.reservedMemory).toBe("1Gi");
    expect(algorithm.minHotWorkers).toBe(2);
    expect(algorithm.options).toMatchObject({ binary: true });
    expect(algorithm.options.opengl).toBeFalsy();
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
