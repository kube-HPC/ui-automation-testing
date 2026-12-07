# Add Pipeline Validation Test

Checks the wizard validation feedback and that invalid pipelines are not created.

Note: the wizard Submit does not block on client-side validation. Field errors appear while typing,
and on Submit the server rejects the invalid pipeline and an error message is shown.

## Flow and assertions

1. Open the Add Pipeline wizard and reset the draft.
2. Submit with an empty name → error message `required property 'name'`, the wizard stays open.
3. Type a name and clear it → field error `Pipeline name is required`.
4. Fill a valid name, set a 33-character node name → field error `Node Name has to be shorter than 32 characters`.
5. Fix the node name, leave the algorithm empty, Submit → error message `please provide algorithm name`,
   the wizard stays open and the API confirms the pipeline does not exist.

## Cleanup

Delete the pipeline in `finally` (only relevant if a regression created it).
