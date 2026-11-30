# Memory legend totals match bars and pie

## Overview

Verifies that the total shown in the Memory chart legend equals the sum of the per-node bars and matches the value in the "Total Resource Pie Chart".

## Flow

1. Open the root page and navigate to Memory & Storage.
2. Wait for the Memory chart legend to render.
3. Pick the first legend key that exists, by priority: `reserved`, then `free`, then `other`.
4. Read the legend total for that key (`mem-chart-legend-total-<key>`).
5. Sum `data-value` of all bars with `data-key="<key>"` across every node and compare to the legend total (2 decimals).
6. Find the pie arc label with the same value and hover it; assert the pie tooltip shows `<key>: <value>`.

## Assertions

- Sum of all node bars for the key equals the legend total.
- The pie contains a slice with the same value, and that slice belongs to the chosen key.
