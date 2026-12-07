# Add Pipeline Hyperparams Test

Creates a batch pipeline with a Hyper Params tuner node.

## Flow

1. Create an objective pipeline (and its algorithm) through the API.
2. Open the Add Pipeline wizard and reset the draft.
3. Initial step: fill the name.
4. Nodes step: node 0 kind `Hyper Params`, node name `tuner`, objective pipeline from the autocomplete,
   Number Of Trials `4`, Add Params → name `lr`, suggest `uniform` (default), low `0`, high `1`.
5. Submit.

## Assertions

- The pipeline row appears in the pipelines table.
- The API returns a `hyperparamsTuner` node with the objective pipeline, `numberOfTrials: 4`
  and `hyperParams: [{ name: "lr", suggest: "uniform", low: 0, high: 1 }]`.

## Cleanup

Delete the new pipeline, the objective pipeline and the algorithm through the API in `finally`.
