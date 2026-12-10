# New Algorithm Validation Test

## What the test does

1. Opens the New Algorithm form (default source is Git).
2. Clicks `Save` on the empty form and checks the required errors: algorithm name,
   `GIT URL required`, `Environment is required`, `Entry Point is required`.
3. Fills an invalid name (`Invalid_Name`) and checks the name error.
4. Fills a name that starts and ends with a dash (`-invalid-name-`) and checks the name error.
5. Fills a valid name and checks the name error is gone.
6. Switches to the `Docker image` source, saves, and checks `Image URL required`.
7. Switches to the `File` source, fills environment and entry point without a file, saves,
   and checks the `Please provide a file!` notification and the `File Required` hint.
8. Uploads the zip file and checks the hint changes to `File Uploaded` (without saving).
9. Verifies the form is still open and that no algorithm was created (API returns 404).

## Expected result

Every invalid state is blocked on the client with a clear message and nothing is stored.
