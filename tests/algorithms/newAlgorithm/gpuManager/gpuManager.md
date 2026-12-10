# New Algorithm GPU / KAI Scheduler Tests

Each test fills a Docker image algorithm, expands the `GPU / KAI Scheduler` section,
saves, verifies the stored algorithm through the API and deletes it in cleanup.

## new algorithm gpu mode

1. Checks `GPU` is the default resource mode and GPU Usage is `0`.
2. Clears GPU Usage, saves, and checks the `GPU is required` error.
3. Switches to `KAI` (GPU input disappears) and back to `GPU`.
4. Sets GPU Usage to `0` and saves (the CI/CD cluster has no GPU nodes, so `gpu > 0` is rejected by the server).
5. API: `gpu` is `0` and there is no `kaiObject`.

## new algorithm kai memory allocation

1. Switches the resource mode to `KAI`.
2. Checks the GPU input is removed, the queue defaults to `default` and the allocation type is `Memory`.
3. Clears the queue, saves, and checks the queue required error.
4. Fills the queue `default`, sets KAI memory to `1` `Gi` and saves.
5. API: `kaiObject` is `{ queue: "default", memory: "1Gi" }` and there is no `gpu`.

## new algorithm kai fraction allocation

1. Switches the resource mode to `KAI` and the allocation type to `Fraction`.
2. Checks the KAI memory field is removed; saving without a fraction shows
   `Fraction allocation is required`.
3. Sets the fraction to `0.5` and saves.
4. API: `kaiObject` is `{ queue: "default", fraction: 0.5 }` and there is no `gpu`.

## Expected result

Only the selected resource type is stored: `gpu` in GPU mode, `kaiObject` in KAI mode.
