# Storage chart exists and has data

## Overview

Verifies that the Storage chart section is visible, expandable, and displays data with a rendered pie chart.

## Flow

1. Open the root page and navigate to Memory & Storage.
2. Expand the Storage section (which is in a Collapsible).
3. Assert that the total capacity value is present and not empty.
4. Assert that the storage pie chart is rendered as SVG.

## Assertions

- Storage section is visible after expansion.
- Total capacity value is not empty and not "0 B".
- Storage pie chart exists and contains SVG elements.
