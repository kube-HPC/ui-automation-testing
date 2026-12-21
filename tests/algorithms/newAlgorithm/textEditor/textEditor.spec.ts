import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import { DEFAULT_ALGORITHM_IMAGE } from "../../../../api/mocks/Algorithms/algorithmPayload";
import {
  expandSection,
  expectAlgorithmFormClosedWithSuccess,
  fillImageAlgorithm,
  getAlgorithmTextEditorContent,
  openAddAlgorithmForm,
  openAlgorithmTextEditor,
  replaceAlgorithmTextEditorContent,
} from "../../../../helpers/addAlgorithmForm";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

test("new algorithm text editor sync", async ({ page }) => {
  const algorithmName = generateTestName("newAlgJson");
  const formDescription = "from form";
  const editorDescription = "from json editor";
  const backToFormButton = page.getByTestId(
    "add-algorithm-json-back-to-form-button",
  );

  // Valid algorithm JSON written directly in the editor
  const editorAlgorithm = {
    name: getNamePrefix(algorithmName),
    type: "Image",
    algorithmImage: DEFAULT_ALGORITHM_IMAGE,
    description: editorDescription,
    cpu: 0.3,
    gpu: 0,
    mem: "512Mi",
    minHotWorkers: 0,
    reservedMemory: "512Mi",
    options: {},
    workerEnv: {},
    algorithmEnv: {},
    sideCars: [],
  };

  try {
    await openAddAlgorithmForm(page);

    // Form -> editor: the JSON reflects the form values
    await fillImageAlgorithm(page, {
      name: algorithmName,
      description: formDescription,
      image: DEFAULT_ALGORITHM_IMAGE,
    });
    await openAlgorithmTextEditor(page);
    // Monaco renders lines asynchronously, so poll until the content is drawn
    const editorContent = () =>
      expect.poll(() => getAlgorithmTextEditorContent(page));
    await editorContent().toContain(
      `"name": "${getNamePrefix(algorithmName)}"`,
    );
    await editorContent().toContain(`"description": "${formDescription}"`);
    await editorContent().toContain(`"type": "Image"`);
    await editorContent().toContain(
      `"algorithmImage": "${DEFAULT_ALGORITHM_IMAGE}"`,
    );
    await expect(page.getByTestId("add-algorithm-save-button")).toHaveCount(0);

    // Editor -> form: the edited JSON is applied to the form fields
    await replaceAlgorithmTextEditorContent(
      page,
      JSON.stringify(editorAlgorithm, null, 2),
    );
    await backToFormButton.click();
    await expect(
      page.getByTestId("add-algorithm-main-description-input"),
    ).toHaveValue(editorDescription);
    await expect(
      page.getByTestId("add-algorithm-image-algorithm-image-input"),
    ).toHaveValue(DEFAULT_ALGORITHM_IMAGE);
    await expandSection(page, "resources");
    await expect(page.getByTestId("add-algorithm-main-cpu-input")).toHaveValue(
      "0.3",
    );

    // Submit from the editor
    await openAlgorithmTextEditor(page);
    await editorContent().toContain(`"cpu": 0.3`);
    await page.getByTestId("add-algorithm-json-submit-button").click();
    await expectAlgorithmFormClosedWithSuccess(page);

    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm).toMatchObject({
      name: getNamePrefix(algorithmName),
      algorithmImage: DEFAULT_ALGORITHM_IMAGE,
      description: editorDescription,
      cpu: 0.3,
      mem: "512Mi",
    });
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
