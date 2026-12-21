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

test("new algorithm gpu mode", async ({ page }) => {
  const algorithmName = generateTestName("newAlgGpu");
  const gpuInput = page.getByTestId("add-algorithm-main-gpu-input");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await expandSection(page, "gpu-manager");

    // GPU is the default resource mode
    await expect(
      page
        .getByTestId("add-algorithm-main-resource-mode-radio-group")
        .getByRole("radio", { name: "GPU" }),
    ).toBeChecked();
    await expect(gpuInput).toHaveValue("0");

    // GPU is required
    await gpuInput.fill("");
    await page.getByTestId("add-algorithm-save-button").click();
    await expect(page.getByText("GPU is required")).toBeVisible();

    // Switching to KAI and back to GPU drops the KAI configuration.
    // GPU stays 0 because the CI/CD cluster has no GPU nodes and rejects gpu > 0.
    const resourceMode = page.getByTestId(
      "add-algorithm-main-resource-mode-radio-group",
    );
    await resourceMode.getByText("KAI").click();
    await expect(gpuInput).toHaveCount(0);
    await resourceMode.getByText("GPU").click();
    await gpuInput.fill("0");
    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.gpu).toBe(0);
    expect(algorithm.kaiObject).toBeUndefined();
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});

test("new algorithm kai memory allocation", async ({ page }) => {
  const algorithmName = generateTestName("newAlgKaiMem");
  const queueInput = page.getByTestId("add-algorithm-main-kai-queue-input");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await expandSection(page, "gpu-manager");

    await page
      .getByTestId("add-algorithm-main-resource-mode-radio-group")
      .getByText("KAI")
      .click();

    // KAI hides GPU and starts with the default queue and memory allocation
    await expect(page.getByTestId("add-algorithm-main-gpu-input")).toHaveCount(
      0,
    );
    await expect(queueInput).toHaveValue("default");
    await expect(
      page
        .getByTestId("add-algorithm-main-kai-allocation-type-radio-group")
        .getByRole("radio", { name: "Memory" }),
    ).toBeChecked();

    // Queue is required
    await queueInput.fill("");
    await page.getByTestId("add-algorithm-save-button").click();
    await expect(
      page.getByText("Queue is required for KAI mode."),
    ).toBeVisible();

    await queueInput.fill("default");
    // Wait for the error to leave so the layout does not shift under the unit dropdown
    await expect(page.getByText("Queue is required for KAI mode.")).toHaveCount(
      0,
    );
    await setMemoryField(page, "add-algorithm-main-kai-memory", 1, "Gi");
    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.kaiObject).toEqual({ queue: "default", memory: "1Gi" });
    expect(algorithm.gpu).toBeUndefined();
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});

test("new algorithm kai fraction allocation", async ({ page }) => {
  const algorithmName = generateTestName("newAlgKaiFrac");
  const fractionInput = page.getByTestId(
    "add-algorithm-main-kai-fraction-input",
  );

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await expandSection(page, "gpu-manager");

    await page
      .getByTestId("add-algorithm-main-resource-mode-radio-group")
      .getByText("KAI")
      .click();
    await page
      .getByTestId("add-algorithm-main-kai-allocation-type-radio-group")
      .getByText("Fraction")
      .click();

    // Fraction replaces the memory field and is required
    await expect(
      page.getByTestId("add-algorithm-main-kai-memory-number"),
    ).toHaveCount(0);
    await page.getByTestId("add-algorithm-save-button").click();
    await expect(
      page.getByText("Fraction allocation is required"),
    ).toBeVisible();

    await fractionInput.fill("0.5");
    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.kaiObject).toEqual({ queue: "default", fraction: 0.5 });
    expect(algorithm.gpu).toBeUndefined();
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
