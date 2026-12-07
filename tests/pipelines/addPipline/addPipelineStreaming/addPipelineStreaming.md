# Add Pipeline Streaming Test

Creates a streaming pipeline with a gateway node, an algorithm node and a default streaming flow.

## Flow

1. Create a disposable algorithm through the API.
2. Open the Add Pipeline wizard and reset the draft.
3. Initial step: fill the name and choose `Streaming`.
4. Nodes step:
   - Verify the node kinds: `Gateway` is offered, `Output` and `Hyper Params` are not.
   - Node 0: kind `Gateway`, node name `gateway`, gateway name `gw`.
   - Add Node → `node-b` with the algorithm.
5. Options step: add the flow `main = gateway >> node-b` and choose `main` as the Default Flow.
6. Submit.

## Assertions

- The pipeline row appears in the pipelines table.
- The API returns `kind: stream`, a `gateway` node with `spec.name = gw`, the algorithm node,
  and `streaming: { flows: { main: "gateway >> node-b" }, defaultFlow: "main" }`.

## Cleanup

Delete the pipeline and the algorithm through the API in `finally`.
