import { expect, Page, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../../api/mocks/Algorithms/algorithmPayload";
import {
  addVolumeMount,
  fillImageAlgorithm,
  openAddAlgorithmForm,
  saveAlgorithm,
} from "../../../../helpers/addAlgorithmForm";
import { generateTestName } from "../../../../helpers/testDataFactory";

const volumes = "add-algorithm-main-volumes";
const volumeMounts = "add-algorithm-main-volume-mounts";

type VolumeType =
  "EmptyDir" | "persistentVolumeClaim (PVC)" | "ConfigMap" | "Secret";

/**
 * Adds a volume, selects its type and fills its value input.
 */
async function addVolume(
  page: Page,
  index: number,
  name: string,
  type: VolumeType,
  valueTestId?: string,
  value?: string,
) {
  await page.getByTestId(`${volumes}-add-button`).click();
  await page.getByTestId(`${volumes}-name-${index}`).fill(name);
  await page.getByTestId(`${volumes}-type-${index}`).getByText(type).click();
  if (valueTestId && value !== undefined) {
    await page.getByTestId(`${volumes}-${valueTestId}-${index}`).fill(value);
  }
}

test("new algorithm volumes", async ({ page }) => {
  const algorithmName = generateTestName("newAlgVolumes");

  try {
    await openAddAlgorithmForm(page);
    await fillImageAlgorithm(page, {
      name: algorithmName,
      image: DEFAULT_ALGORITHM_IMAGE,
    });

    // One volume of each type. EmptyDir is the default type.
    await page.getByTestId(`${volumes}-add-button`).click();
    await page.getByTestId(`${volumes}-name-0`).fill("empty-vol");
    await expect(
      page.getByTestId(`${volumes}-value-empty-dir-0`),
    ).toBeVisible();

    await addVolume(
      page,
      1,
      "pvc-vol",
      "persistentVolumeClaim (PVC)",
      "value-pvc",
      "my-claim",
    );
    await addVolume(
      page,
      2,
      "config-vol",
      "ConfigMap",
      "value-config-map",
      "my-config",
    );
    await addVolume(
      page,
      3,
      "secret-vol",
      "Secret",
      "value-secret",
      "my-secret",
    );

    // Switching the type swaps the value input
    await expect(page.getByTestId(`${volumes}-value-empty-dir-3`)).toHaveCount(
      0,
    );

    // An extra volume is added and removed again
    await addVolume(page, 4, "removed-vol", "EmptyDir");
    await page.getByTestId(`${volumes}-remove-4`).click();
    await expect(page.getByTestId(`${volumes}-name-4`)).toHaveCount(0);

    // Volume mounts: one is kept, one is removed
    await addVolumeMount(page, volumeMounts, 0, "pvc-vol", "/mnt/pvc");
    await addVolumeMount(page, volumeMounts, 1, "config-vol", "/mnt/config");
    await page.getByTestId(`${volumeMounts}-remove-1`).click();
    await expect(page.getByTestId(`${volumeMounts}-name-1`)).toHaveCount(0);

    await saveAlgorithm(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm.volumes).toEqual([
      { name: "empty-vol", emptyDir: {} },
      { name: "pvc-vol", persistentVolumeClaim: { claimName: "my-claim" } },
      { name: "config-vol", configMap: { name: "my-config" } },
      { name: "secret-vol", secret: { secretName: "my-secret" } },
    ]);
    expect(algorithm.volumeMounts).toEqual([
      { name: "pvc-vol", mountPath: "/mnt/pvc" },
    ]);
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
