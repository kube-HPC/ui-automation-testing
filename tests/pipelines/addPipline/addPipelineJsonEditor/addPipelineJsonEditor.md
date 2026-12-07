# Add Pipeline JSON Editor Test

Checks the sync between the wizard and the JSON text editor, and submitting from the editor.

## Flow and assertions

1. Create a disposable algorithm through the API.
2. Open the Add Pipeline wizard and reset the draft.
3. Fill the name, description `from wizard`, node name and algorithm, then open the Text editor
   → the JSON contains the name and the description.
4. Replace the JSON with invalid text and click Back to wizard → the editor stays open.
5. Replace the JSON with a valid pipeline (description `from json editor`, priority `2`) and click Back to wizard
   → the Initial step description field shows `from json editor`.
6. Open the Text editor again → the JSON keeps the new description. Click the editor Submit
   → success message, the wizard closes.
7. The API returns the pipeline with the editor description, `priority: 2` and the algorithm node.

## Cleanup

Delete the pipeline and the algorithm through the API in `finally`.
