# Add Pipeline Multi Node Test

Creates a batch pipeline with a flow input, two connected algorithm nodes and non-default advanced options.

## Flow

1. Create a disposable algorithm through the API.
2. Open the Add Pipeline wizard and reset the draft.
3. Initial step: fill the name and add the flow input `inp = [1,2]`.
4. Nodes step:
   - `node-a`: the algorithm, input `(@)Output of` → `flowInput.inp`.
   - Add Node → `node-b`: the algorithm, input `(@)Output of` → `node-a`.
5. Options step: Concurrent Amount `5`, uncheck Reject on Failure, Pipeline TTL `7200`, Active TTL `600`,
   Verbosity `debug`, Priority `1`.
6. Submit.

## Assertions

- The pipeline row appears in the pipelines table.
- The API returns `flowInput: { inp: [1, 2] }`, `node-a.input = ["@flowInput.inp"]`, `node-b.input = ["@node-a"]`,
  `priority: 1` and the options `ttl`, `activeTtl`, `progressVerbosityLevel`, `concurrentPipelines`.

## Cleanup

Delete the pipeline and the algorithm through the API in `finally`.
