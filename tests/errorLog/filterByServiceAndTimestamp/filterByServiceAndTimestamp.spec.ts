import { expect, test } from "@playwright/test";
import {
  antPickerSelectDateTime,
  parseTableTimestamp,
} from "../../../helpers/datePicker";
import { gotoRoot } from "../../../helpers/global";
import {
  NamesLeftLink,
  getSideBarLeftLink,
} from "../../../helpers/sideBarLeft";
import {
  antTableFindRowByText,
  antTableGetColumnValues,
} from "../../../helpers/tableAntd";

test("filter error log by service name and timestamp", async ({ page }) => {
  await gotoRoot(page);
  const errorlogLink = getSideBarLeftLink(page, NamesLeftLink.ERROR_LOG);
  if (!(await errorlogLink.isVisible())) {
    await getSideBarLeftLink(page, NamesLeftLink.OBSERVABILITY).click();
  }
  await expect(errorlogLink).toBeVisible();
  await errorlogLink.click();

  // Extract service names from the table
  const table = page.getByTestId("tableAntd");
  await expect(
    table.getByRole("columnheader", { name: "Service Name", exact: true }),
  ).toBeVisible();
  await expect(table.locator("tbody tr.ant-table-row").first()).toBeVisible();
  await expect(
    table.locator("tbody tr.ant-table-row").first(),
  ).toBeVisible();
  const serviceNames = await antTableGetColumnValues(page, "Service Name");

  expect(serviceNames.length).toBeGreaterThan(0);

  // The table shows a display name (e.g. "Algorithm Builder"), while the search expects the service id
  const normalizeServiceName = (name: string) =>
    name.toLowerCase().replace(/ /g, "-");
  const firstServiceDisplayName = serviceNames[0];
  const firstServiceName = normalizeServiceName(firstServiceDisplayName);

  // Filter by Service Name
  const searchInput = page.getByTestId("service-name-search").locator("input");
  await searchInput.click();
  await searchInput.fill(firstServiceName);
  const expectOnlyFilteredService = () =>
    expect
      .poll(async () => {
        const filteredNames = await antTableGetColumnValues(
          page,
          "Service Name",
        );
        return (
          filteredNames.length > 0 &&
          filteredNames.every((name) =>
            normalizeServiceName(name).includes(firstServiceName),
          )
        );
      })
      .toBe(true);
  await expectOnlyFilteredService();
  await expect
    .poll(async () => {
      const filteredNames = await antTableGetColumnValues(page, "Service Name");
      return (
        filteredNames.length > 0 &&
        filteredNames.every((name) =>
          name.toLowerCase().replace(/ /g, "-").includes(firstServiceName),
        )
      );
    })
    .toBe(true);

  // Extract timestamps from the table
  const timestamps = await antTableGetColumnValues(page, "Time Stamp");
  expect(timestamps.length).toBeGreaterThan(0);

  const firstTimestamp = timestamps[0];
  const timestampDate = parseTableTimestamp(firstTimestamp);
  const oneHourMs = 60 * 60 * 1000;
  const startTime = new Date(timestampDate.getTime() - oneHourMs);
  const endTime = new Date(timestampDate.getTime() + oneHourMs);

  const rangePickers = page.getByTestId("error-log-time-range-picker");

  const fromDatePicker = rangePickers.nth(0);
  await fromDatePicker.click();
  // RangePicker keeps the dropdown open and moves focus to the "to" input
  await antPickerSelectDateTime(page, startTime, { expectClose: false });
  await expect(fromDatePicker).not.toHaveValue("");

  const toDatePicker = rangePickers.nth(1);
  await expect(toDatePicker).toBeFocused();
  await antPickerSelectDateTime(page, endTime);
  await expect(toDatePicker).not.toHaveValue("");

  // Verify that the table still shows only the filtered service within the time range
  await expectOnlyFilteredService();
  const firstRow = antTableFindRowByText(page, firstServiceDisplayName);
  await expect(firstRow.getLocator()).toBeVisible();
  await expect(firstRow.getLocator()).toContainText(firstServiceDisplayName);
});
