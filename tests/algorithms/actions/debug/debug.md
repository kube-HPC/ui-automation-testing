# Debug Algorithm Test

## What the test does

1. Creates a new algorithm through the API (`generateTestName("debugAlgorithm")`).
2. Navigates to the dashboard and opens the Algorithms screen from the left sidebar.
3. Finds the algorithm row in the table by algorithm name.
4. Hovers the `Debug` (bug icon) action button to open the `Debug Algorithm` popover.
5. Fills the algorithm input with `{"key":"pwdebugtest"}`.
6. Clicks the `Debug` button inside the popover.
7. Opens the Jobs screen from the left sidebar.
8. Finds the created job in the Jobs table by the `pipeline.name` column.
9. Verifies the `Pipeline Type/Tags` cell contains the `de` type tag.
10. Hovers the `de` tag and verifies the tooltip shows `Debug`.
11. Stops the debug job if it is still running, then deletes the algorithm in `finally`.

## Expected result

Running the algorithm in debug mode creates a job whose pipeline types include `debug`, shown as the `de` tag in the Jobs table.
