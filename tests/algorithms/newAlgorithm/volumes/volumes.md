# New Algorithm Volumes Test

## What the test does

1. Opens the New Algorithm form and fills a Docker image algorithm.
2. In the `Volumes` card adds one volume of each type:
   - `empty-vol` with the default `EmptyDir` type (empty value)
   - `pvc-vol` as `persistentVolumeClaim (PVC)` with claim `my-claim`
   - `config-vol` as `ConfigMap` with name `my-config`
   - `secret-vol` as `Secret` with secret `my-secret`
3. Checks that switching the type replaces the EmptyDir value input.
4. Adds an extra volume and removes it again.
5. In the `Volumes Mounts` card adds `pvc-vol` -> `/mnt/pvc` and `config-vol` -> `/mnt/config`,
   then removes the second mount.
6. Saves and fetches the algorithm through the API.
7. Checks `volumes` holds the four volumes in the Kubernetes format and `volumeMounts`
   only holds the `pvc-vol` mount.
8. Cleans up by deleting the algorithm through the API.

## Expected result

Every volume type is stored in its Kubernetes shape; removed volumes and mounts are not stored.
