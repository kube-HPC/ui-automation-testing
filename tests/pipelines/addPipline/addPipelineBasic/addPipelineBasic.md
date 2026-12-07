# Add Pipeline Basic Test

Smoke test for the Add Pipeline wizard: a batch pipeline with one algorithm node and default options.

## Flow

1. Create a disposable algorithm through the API.
2. Open Pipelines from the left sidebar, click `New Pipeline` and reset the wizard draft.
3. Initial step: fill the pipeline name (with the test prefix) and a description.
4. Nodes step: name the template node `node-a` and pick the algorithm from the autocomplete.
5. Options step: keep the defaults and click Submit.

## Assertions

- A success message is shown and the wizard closes.
- The pipeline row appears in the pipelines table.
- The API returns the pipeline with: the description, `kind: batch`, one node with the right `nodeName` and `algorithmName`,
  and the template defaults (`priority: 3`, `ttl: 3600`, `batchTolerance: 80`, `progressVerbosityLevel: info`).

## Cleanup

Delete the pipeline and the algorithm through the API in `finally`.
