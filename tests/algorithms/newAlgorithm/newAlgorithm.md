# New Algorithm Test

## What the test does

1. Generates a unique algorithm name with the prefix `newAlgorithm`.
2. Opens the Algorithms screen and clicks `New Algorithm`.
3. Fills the algorithm name and the description `Description test`.
4. Selects the `Docker image` source and fills the image `hkube/algorithm-example-python`.
5. Expands the `Resources` section and sets `CPU Usage` to `0.2`.
6. Clicks `Save` and waits for the `Algorithm Applied` message and for the form to close.
7. Verifies the algorithm row is shown in the Algorithms table.
8. Fetches the algorithm through the API and checks the saved fields and the form defaults
   (memory `256Mi`, GPU `0`, min hot workers `0`, reserved memory `512Mi`).
9. Cleans up by deleting the created algorithm through the API.

## Expected result

The algorithm is created with the values from the form and the form defaults, and is removed in cleanup.
