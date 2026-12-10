# New Algorithm From Code File Test

## What the test does

1. Opens the New Algorithm form and fills a unique algorithm name.
2. Selects the `File` source.
3. Selects the `Python` environment and fills the entry point `algoTestRun.py`.
4. Uploads `api/mocks/Algorithms/algoTest.zip` and checks the `File Uploaded` hint.
5. Clicks `Save`.
6. Verifies the app opens the algorithm `Builds` tab and a build row is shown
   (build completion is covered by `algorithmOverview/build`).
7. Fetches the algorithm through the API and checks `env`, `entryPoint` and that no
   Git configuration was stored.
8. Cleans up by deleting the algorithm through the API.

## Expected result

The code algorithm is stored with its environment and entry point and a build is triggered.
