# Pipeline Cron Test

Covers the Cron Job column in the pipelines table: the on/off toggle, the Edit cron icon and the Schedule Wizard modal.

## Flow

1. Create a pipeline (cron disabled, pattern `0 * * * *`) and its algorithm using API helpers.
2. Open the pipelines page from the left sidebar and find the pipeline row.
3. Table toggle (`pipeline-cron-toggle`):
   - Verify it starts off and the cell shows `Cron 0 * * * *`.
   - Turn it on and verify the "Next: ..." text appears.
   - Turn it off again.
4. Click the Edit cron icon (`pipeline-cron-edit`):
   - The Schedule Wizard modal opens with the title, cron builder and current expression.
   - Cron is turned on automatically (modal and table toggles are both on).
5. Toggle inside the modal (`cron-wizard-toggle`): turn off and on, verifying the table toggle follows.
6. Type an invalid expression: verify the error (`cron-wizard-error`) and close with Cancel.
7. Reopen and close with the X button.
8. Reopen, type `*/5 * * * *` and click OK.
9. Reload the page: cron is still on; turn it off and verify the cell shows `Cron */5 * * * *`.
10. Schedule selects: open Edit cron again, click the builder's Clear button (input becomes `* * * * *`), choose `year` in the period select (`select-period`) and verify the 5 field selects appear.
11. Pick January (months), 15 (month days), Monday (week days), 10 (hours), 30 (minutes) and verify the Cron input shows `30 10 15 1 1`.
12. Click OK, reload, turn the cron off and verify the cell shows `Cron 30 10 15 1 1`.
13. Cleanup pipeline and algorithm in the finally block.

## Selectors

Table cell: `pipeline-cron-cell`, `pipeline-cron-toggle`, `pipeline-cron-next`, `pipeline-cron-pattern`, `pipeline-cron-edit`.

Modal: `cron-wizard-modal`, `cron-wizard-title`, `cron-wizard-toggle`, `cron-wizard-input`, `cron-wizard-builder`, `cron-wizard-error`, `cron-wizard-ok`, `cron-wizard-cancel`, `cron-wizard-close`.

Cron builder ([react-js-cron](https://www.npmjs.com/package/react-js-cron)): `select-period`, `custom-select-months`, `custom-select-month-days`, `custom-select-week-days`, `custom-select-hours`, `custom-select-minutes`.
