# New Algorithm Advanced Options Test

## What the test does

1. Opens the New Algorithm form and fills a Docker image algorithm.
2. Expands the `Advanced` section and checks the defaults: reserved memory `512` (Mi),
   min hot workers `0`.
3. Sets reserved memory to `1` `Gi` and min hot workers to `2`.
4. Selects the `Binary` option.
5. Saves and fetches the algorithm through the API.
6. Checks `reservedMemory` is `1Gi`, `minHotWorkers` is `2`, `options.binary` is `true`
   and `opengl` is not enabled.
7. Cleans up by deleting the algorithm through the API.

## Expected result

The advanced values from the form are stored on the algorithm.
