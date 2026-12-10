import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import {
  ALGORITHM_CODE_ZIP_PATH,
  expectBuildStarted,
  fillAlgorithmName,
  openAddAlgorithmForm,
  pickSelectOption,
  selectSourceType,
} from "../../../../helpers/addAlgorithmForm";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("new algorithm from code file", async ({ page }) => {
  const algorithmName = generateTestName("newAlgCode");
  const entryPoint = "algoTestRun.py";

  try {
    await openAddAlgorithmForm(page);
    await fillAlgorithmName(page, algorithmName);
    await selectSourceType(page, "code");

    await pickSelectOption(
      page,
      "add-algorithm-code-environment-select",
      "Python",
    );
    await page
      .getByTestId("add-algorithm-code-entry-point-input")
      .fill(entryPoint);
    // The upload test id is rendered on the file input itself
    await page
      .getByTestId("add-algorithm-code-upload-dragger")
      .setInputFiles(ALGORITHM_CODE_ZIP_PATH);
    await expect(page.getByText("File Uploaded")).toBeVisible();

    await page.getByTestId("add-algorithm-save-button").click();

    // UI: saving a Code algorithm opens its Builds tab with a new build
    await expectBuildStarted(page);

    // API: the stored algorithm holds the code configuration
    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm).toMatchObject({
      name: getNamePrefix(algorithmName),
      env: "python",
      entryPoint,
    });
    expect(algorithm.gitRepository).toBeUndefined();
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
