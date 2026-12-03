# Driver expanded row shows running job and logs

## Overview

This test verifies that expanding a row in the Drivers table shows the job the driver is currently running, and the driver's logs.

## Flow

1. Generate a unique test resource name.
2. Create a pipeline with a long-running algorithm (`LONG_RUNNING_ALGORITHM_IMAGE`) using the API helpers, so the job stays active on the driver.
3. Navigate to the Pipelines section, run the pipeline, and confirm via "Run check".
4. Navigate to the Drivers screen.
5. Type the prefixed pipeline name into the header filter ("Filter Entities 🎉"). The filter also searches inside each driver's jobs, so only the driver running this job remains.
6. Expand the driver row via the `drivers-table-expandable` icon.
7. Check the inner jobs table and the logs card inside the expanded row.
8. Clean up the pipeline and algorithm in a finally block.

## Key implementation details

- Uses `generateTestName("driverExpandedRow")` and `getNamePrefix` for the name shown in the UI.
- The Drivers screen is an ANTD table; the expanded content contains a nested `tableAntd`, so assertions are scoped to `tr.ant-table-expanded-row`.
- Simulator selectors: `drivers-table-expandable` (expand icon), `driver-logs` (logs card), `[data-log-level]` (log lines in `LogsViewer`).
- Logs are fetched according to the log source set in Settings; the environment must have access to that source.

## Assertions

- Exactly one driver row remains after filtering.
- The expanded row's jobs table contains the pipeline name with status `active`.
- The `driver-logs` card is visible and contains at least one log line.

## Cleanup

The test always attempts to delete the created pipeline and algorithm in the `finally` block, swallowing cleanup errors with `.catch(console.error)`.
