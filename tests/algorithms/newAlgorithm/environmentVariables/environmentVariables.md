# New Algorithm Environment Variables Test

## What the test does

1. Opens the New Algorithm form and fills a Docker image algorithm.
2. Expands the `Environment Variable` section.
3. Adds two Worker env entries: `WORKER_A=value-a`, `WORKER_B=value-b`.
4. Adds two Algorithm env entries (`ALG_REMOVED`, `ALG_KEPT`) and removes the first one;
   checks the remaining entry moved to index 0.
5. Adds an empty Worker entry, saves, and checks the `Missing key` / `Missing value` errors.
6. Removes the empty entry and checks the errors are gone.
7. Saves and fetches the algorithm through the API.
8. Checks `workerEnv` has both worker entries and `algorithmEnv` only has `ALG_KEPT`.
9. Cleans up by deleting the algorithm through the API.

## Expected result

Worker and algorithm env entries are stored as key/value objects; removed and empty entries are not stored.
