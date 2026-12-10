import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../../api/mocks/Algorithms/algorithmPayload";
import {
  addKeyValue,
  addVolumeMount,
  expandSection,
  fillImageAlgorithm,
  openAddAlgorithmForm,
  saveAlgorithm,
} from "../../../../helpers/addAlgorithmForm";
import { generateTestName } from "../../../../helpers/testDataFactory";

const sideCar = "add-algorithm-main-sidecar";

test("new algorithm side car", async ({ page }) => {
  const algorithmName = generateTestName("newAlgSideCar");
  const saveButton = page.getByTestId("add-algorithm-save-button");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await expandSection(page, "sidecar");

    // First side car: container, environment and volume mount
    await page.getByTestId(`${sideCar}-add-button`).click();
    const nameInput = page.getByTestId(`${sideCar}-container-name-0`);

    // Container image is required and the name allows letters, numbers and dashes only
    await nameInput.fill("bad_name");
    await saveButton.click();
    await expect(
      page.getByText("Allowed letters and numbers only"),
    ).toBeVisible();
    await expect(page.getByText("Missing container Image")).toBeVisible();

    await nameInput.fill("my-sidecar");
    await page.getByTestId(`${sideCar}-container-image-0`).fill("busybox");
    await addKeyValue(
      page,
      `${sideCar}-environment-0`,
      0,
      "SC_KEY",
      "sc-value",
    );
    await addVolumeMount(
      page,
      `${sideCar}-volume-mounts-0`,
      0,
      "shared-data",
      "/data",
    );

    // Second side car is added and removed again
    await page.getByTestId(`${sideCar}-add-button`).click();
    await expect(page.getByTestId(`${sideCar}-container-name-1`)).toBeVisible();
    await page.getByTestId(`${sideCar}-remove-1`).click();
    await expect(page.getByTestId(`${sideCar}-container-name-1`)).toHaveCount(
      0,
    );

    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.sideCars).toEqual([
      {
        container: { name: "my-sidecar", image: "busybox" },
        environments: { SC_KEY: "sc-value" },
        volumeMounts: [{ name: "shared-data", mountPath: "/data" }],
      },
    ]);
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
