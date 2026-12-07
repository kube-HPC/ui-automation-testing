# Add Pipeline Triggers Test

Creates a pipeline with webhooks, a cron trigger and a pipeline trigger.

## Flow

1. Create a source pipeline (and its algorithm) through the API.
2. Open the Add Pipeline wizard and reset the draft.
3. Initial step: fill the name. Nodes step: `node-a` with the algorithm.
4. Options step:
   - Webhooks: Progress `example.com/progress`, Result `example.com/result` (default `http://` prefix).
   - Cron: pattern `*/30 * * * *` and enable the switch.
   - Pipelines trigger: pick the source pipeline.
5. Submit.

## Assertions

- The pipeline row appears in the pipelines table.
- The API returns the webhooks with the `http://` prefix, `triggers.cron = { enabled: true, pattern }`
  and `triggers.pipelines = [source pipeline]`.

## Cleanup

Delete the new pipeline, the source pipeline and the algorithm through the API in `finally`.
