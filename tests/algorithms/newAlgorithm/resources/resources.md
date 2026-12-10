# New Algorithm Resources Test

## What the test does

1. Opens the New Algorithm form and fills a Docker image algorithm (name + image).
2. Checks the `Resources` section is collapsed (CPU input hidden).
3. Expands `Resources` and checks the defaults: CPU `1`, memory `256` (Mi).
4. Sets CPU to `0.5` and memory to `2` `Gi`.
5. Clicks `Save` and waits for the success message.
6. Fetches the algorithm through the API and checks `cpu` is `0.5` and `mem` is `2Gi`.
7. Cleans up by deleting the algorithm through the API.

## Expected result

The CPU and memory values from the form are stored on the algorithm.
