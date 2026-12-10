import { expect, test } from "@playwright/test";
import { deleteAlgorithm, getAlgorithm } from "../../../../api/algorithmApi";
import {
  expectBuildStarted,
  fillAlgorithmName,
  openAddAlgorithmForm,
  pickSelectOption,
  selectSourceType,
} from "../../../../helpers/addAlgorithmForm";
import { getNamePrefix } from "../../../../helpers/global";
import { generateTestName } from "../../../../helpers/testDataFactory";

// Public example repository already used by algorithms on the cluster.
const gitRepositoryPath = "github.com/kube-HPC/examples";
const entryPoint = "summarize/reduce.js";

test("new algorithm from git repository", async ({ page }) => {
  const algorithmName = generateTestName("newAlgGit");

  try {
    await openAddAlgorithmForm(page);
    await fillAlgorithmName(page, algorithmName);

    // Git is the default source
    await expect(
      page.getByTestId("add-algorithm-source-type-gitRepository"),
    ).toBeChecked();
    await selectSourceType(page, "gitRepository");

    const gitKind = page.getByTestId("add-algorithm-git-kind-radio-group");
    await expect(gitKind.getByRole("radio", { name: "github" })).toBeChecked();

    await page
      .getByTestId("add-algorithm-git-url-input")
      .fill(gitRepositoryPath);
    await expect(
      page.getByTestId("add-algorithm-git-branch-input"),
    ).toHaveValue("master");
    await pickSelectOption(
      page,
      "add-algorithm-git-environment-select",
      "Node.js",
    );
    await page
      .getByTestId("add-algorithm-git-entry-point-input")
      .fill(entryPoint);

    await page.getByTestId("add-algorithm-save-button").click();

    // UI: saving a Git algorithm opens its Builds tab with a new build
    await expectBuildStarted(page);

    // API: the stored algorithm holds the Git configuration
    const algorithm = await getAlgorithm(algorithmName);
    expect(algorithm).toMatchObject({
      name: getNamePrefix(algorithmName),
      env: "nodejs",
      entryPoint,
      gitRepository: {
        url: `https://${gitRepositoryPath}.git`,
        branchName: "master",
        gitKind: "github",
      },
    });
  } finally {
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
