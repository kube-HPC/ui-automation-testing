# New Algorithm From Git Test

## What the test does

1. Opens the New Algorithm form and fills a unique algorithm name.
2. Checks that `Git` is the default source and `github` is the default Git host.
3. Fills the repository URL `github.com/kube-HPC/examples` (the form adds `https://` and `.git`).
4. Checks the default branch is `master`.
5. Selects the `Node.js` environment and fills the entry point `summarize/reduce.js`.
6. Clicks `Save`.
7. Verifies the app opens the algorithm `Builds` tab and a build row is shown
   (the build itself is not awaited).
8. Fetches the algorithm through the API and checks `env`, `entryPoint` and the
   `gitRepository` url, branch and host.
9. Cleans up by deleting the algorithm (and its builds) through the API.

## Expected result

The Git algorithm is stored with the Git configuration and a build is triggered.
