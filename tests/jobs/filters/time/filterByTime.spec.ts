import { expect, test } from "@playwright/test";
import { antPickerSelectDateTime } from "../../../../helpers/datePicker";
import { gotoRootSection } from "../../../../helpers/global";
import { NamesLeftLink } from "../../../../helpers/sideBarLeft";

test("jobs filter by time", async ({ page }) => {
  await gotoRootSection(page, NamesLeftLink.JOBS);

  // Same-day range keeps both dates inside the picker's default (current) month view
  const now = new Date();
  const startTime = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
  );
  const endTime = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
  );

  const fromDatePicker = page.getByTestId("job-filter-date-picker-from");
  await fromDatePicker.click();
  await antPickerSelectDateTime(page, startTime);
  await expect(fromDatePicker).not.toHaveValue("");

  const toDatePicker = page.getByTestId("job-filter-date-picker-to");
  await toDatePicker.click();
  await antPickerSelectDateTime(page, endTime);
  await expect(toDatePicker).not.toHaveValue("");
});
