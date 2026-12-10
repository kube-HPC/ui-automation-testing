# New Algorithm Side Car Test

## What the test does

1. Opens the New Algorithm form and fills a Docker image algorithm.
2. Expands the `Side Car` section and clicks `Add Sidecar`.
3. Fills an invalid container name (`bad_name`) without an image, saves, and checks the
   name pattern error and `Missing container Image`.
4. Fills the container name `my-sidecar` and image `busybox`.
5. Adds a side car environment entry `SC_KEY=sc-value`.
6. Adds a side car volume mount `shared-data` -> `/data`.
7. Adds a second side car and removes it again.
8. Saves and fetches the algorithm through the API.
9. Checks `sideCars` holds exactly the first side car with its container, environments and volume mounts.
10. Cleans up by deleting the algorithm through the API.

## Expected result

The side car is stored with its container, environment and volume mounts; the removed side car is not stored.
