import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../../api/mocks/Algorithms/algorithmPayload";
import {
  addKeyValue,
  expandSection,
  fillImageAlgorithm,
  openAddAlgorithmForm,
  saveAlgorithm,
} from "../../../../helpers/addAlgorithmForm";
import { generateTestName } from "../../../../helpers/testDataFactory";

const workerEnv = "add-algorithm-main-worker-env";
const algorithmEnv = "add-algorithm-main-algorithm-env";

test("new algorithm environment variables", async ({ page }) => {
  const algorithmName = generateTestName("newAlgEnv");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await expandSection(page, "env");

    // Worker env: two entries
    await addKeyValue(page, workerEnv, 0, "WORKER_A", "value-a");
    await addKeyValue(page, workerEnv, 1, "WORKER_B", "value-b");

    // Algorithm env: add two entries, remove the first one
    await addKeyValue(page, algorithmEnv, 0, "ALG_REMOVED", "removed");
    await addKeyValue(page, algorithmEnv, 1, "ALG_KEPT", "kept");
    await page.getByTestId(`${algorithmEnv}-remove-0`).click();
    await expect(page.getByTestId(`${algorithmEnv}-key-0`)).toHaveValue(
      "ALG_KEPT",
    );
    await expect(page.getByTestId(`${algorithmEnv}-key-1`)).toHaveCount(0);

    // An empty entry blocks saving
    await page.getByTestId(`${workerEnv}-add-button`).click();
    await page.getByTestId("add-algorithm-save-button").click();
    await expect(page.getByText("Missing key")).toBeVisible();
    await expect(page.getByText("Missing value")).toBeVisible();
    await page.getByTestId(`${workerEnv}-remove-2`).click();
    await expect(page.getByText("Missing key")).toHaveCount(0);

    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.workerEnv).toEqual({
      WORKER_A: "value-a",
      WORKER_B: "value-b",
    });
    expect(algorithm.algorithmEnv).toEqual({ ALG_KEPT: "kept" });
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
