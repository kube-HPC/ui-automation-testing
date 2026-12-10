# New Algorithm Text Editor Test

## What the test does

1. Opens the New Algorithm form and fills a Docker image algorithm (name, description `from form`, image).
2. Clicks `Text editor` and checks the JSON holds the name, the description `from form`,
   `"type": "Image"` and the image, and that the form `Save` button is gone.
3. Replaces the JSON with a valid algorithm that has the description `from json editor`,
   CPU `0.3` and memory `512Mi`.
4. Clicks `Back to form` and checks the description, image and CPU fields show the JSON values.
5. Opens the text editor again, checks the JSON still has CPU `0.3`, and clicks `Submit`.
6. Waits for the success message and for the form to close.
7. Fetches the algorithm through the API and checks name, image, description, CPU and memory.
8. Cleans up by deleting the algorithm through the API.

## Expected result

Values move between the form and the JSON editor in both directions, and submitting
from the editor stores the JSON values.
