import { expect, test } from "@playwright/test";
import { deleteAlgorithm } from "../../../api/algorithmApi";
import { LONG_RUNNING_ALGORITHM_IMAGE } from "../../../api/mocks/Algorithms/algorithmPayload";
import {
  createPipelineWithAlgorithm,
  deletePipeline,
} from "../../../api/pipelineApi";
import { getNamePrefix, gotoRootSection } from "../../../helpers/global";
import {
  getSideBarLeftLink,
  NamesLeftLink,
} from "../../../helpers/sideBarLeft";
import {
  AntTableRow,
  antTableFindRowByText,
  antTableGetColumnValues,
} from "../../../helpers/tableAntd";
import { hkGridFindRowByColumnText } from "../../../helpers/tableHkGrid";
import { generateTestName } from "../../../helpers/testDataFactory";

test("driver expanded row shows running job and logs", async ({ page }) => {
  const resourceName = generateTestName("driverExpandedRow");
  const algorithmName = `${resourceName}alg`;
  const pipelineName = `${resourceName}pip`;
  const fullPipelineName = getNamePrefix(pipelineName);

  await createPipelineWithAlgorithm(
    pipelineName,
    algorithmName,
    LONG_RUNNING_ALGORITHM_IMAGE,
  );

  try {
    await gotoRootSection(page, NamesLeftLink.PIPELINES);
    await hkGridFindRowByColumnText(page, "name", pipelineName)
      .hkGridGetActionButton("run")
      .click();
    await page.getByRole("button", { name: "Run check" }).click();
    await getSideBarLeftLink(page, NamesLeftLink.ADMINISTRATION).click();
    await getSideBarLeftLink(page, NamesLeftLink.DRIVERS).click();

    // Header filter also matches drivers by the pipeline name of their jobs
    // await page.getByPlaceholder("Filter Entities 🎉").fill(fullPipelineName);

    const driverRows = page
      .getByTestId("tableAntd")
      .first()
      .locator("tbody > tr.ant-table-row");
    await expect(driverRows).toHaveCount(1, { timeout: 60_000 });

    await new AntTableRow(driverRows.first())
      .antTableGetActionButton("drivers-table-expandable")
      .click();

    const expandedRow = page.locator("tr.ant-table-expanded-row").first();
    const jobRow = antTableFindRowByText(
      page,
      fullPipelineName,
      expandedRow,
    ).getLocator();
    await expect(jobRow).toBeVisible();
    await expect(jobRow).toContainText("active");

    const pipelineNames = await antTableGetColumnValues(
      page,
      "Pipeline Name",
      expandedRow,
    );
    expect(pipelineNames).toContain(fullPipelineName);
  } finally {
    await deletePipeline(pipelineName).catch(console.error);
    await deleteAlgorithm(algorithmName).catch(console.error);
  }
});
