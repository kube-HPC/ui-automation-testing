import { expect, test } from "@playwright/test";
import { algorithmExists, deleteAlgorithm } from "../../../../api/algorithmApi";
import {
  ALGORITHM_CODE_ZIP_PATH,
  fillAlgorithmName,
  openAddAlgorithmForm,
  pickSelectOption,
  selectSourceType,
} from "../../../../helpers/addAlgorithmForm";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("new algorithm validation errors", async ({ page }) => {
  const algorithmName = generateTestName("newAlgValid");
  const nameInput = page.getByTestId("add-algorithm-main-name-input");
  const saveButton = page.getByTestId("add-algorithm-save-button");
  const nameError = page.getByText(
    "Lower cased letters and numbers are only allowed in Algorithm Name.",
  );

  try {
    await openAddAlgorithmForm(page);

    // 1. Empty form (default Git source): name and Git fields are required
    await saveButton.click();
    await expect(nameError).toBeVisible();
    await expect(page.getByText("GIT URL required")).toBeVisible();
    await expect(page.getByText("Environment is required")).toBeVisible();
    await expect(page.getByText("Entry Point is required")).toBeVisible();

    // 2. Invalid name: upper case letters and underscore are rejected
    await nameInput.fill("Invalid_Name");
    await saveButton.click();
    await expect(nameError).toBeVisible();

    // 3. Name must not start or end with a dash
    await nameInput.fill("-invalid-name-");
    await saveButton.click();
    await expect(nameError).toBeVisible();

    // 4. A valid name clears the name error
    await fillAlgorithmName(page, algorithmName);
    await expect(nameError).toHaveCount(0);

    // 5. Docker image source without an image
    await selectSourceType(page, "image");
    await saveButton.click();
    await expect(page.getByText("Image URL required")).toBeVisible();

    // 6. File source without a file shows an error notification
    await selectSourceType(page, "code");
    await pickSelectOption(
      page,
      "add-algorithm-code-environment-select",
      "Python",
    );
    await page
      .getByTestId("add-algorithm-code-entry-point-input")
      .fill("algoTestRun.py");
    await saveButton.click();
    await expect(
      page.locator(".ant-notification-notice").filter({
        hasText: "Please provide a file!",
      }),
    ).toBeVisible();
    await expect(page.getByText("File Required")).toBeVisible();

    // 7. Uploading the file switches the hint to "File Uploaded"
    // The upload test id is rendered on the file input itself
    await page
      .getByTestId("add-algorithm-code-upload-dragger")
      .setInputFiles(ALGORITHM_CODE_ZIP_PATH);
    await expect(page.getByText("File Uploaded")).toBeVisible();

    // Nothing was saved and the form is still open
    await expect(saveButton).toBeVisible();
    expect(await algorithmExists(algorithmName)).toBe(false);
  } finally {
    // Only needed if a regression lets the invalid algorithm be created
    await deleteAlgorithm(algorithmName).catch(() => undefined);
  }
});
