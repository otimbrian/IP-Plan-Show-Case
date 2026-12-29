# Basic Architecture

The browser can answer whether a proposed layout fits an empty /24. Saving that layout introduces two more questions. Is the engineer assigned to this customer? Has another engineer reserved any of the same space?

## Design for integrating the planner

The diagram shows a proposed integration with ICC. Only the local preview is implemented in this repository.

```mermaid
flowchart TD
  A["React branch form"] --> B["Local preview"]
  B --> C{"Engineer approves?"}
  C -->|Revise| A
  C -->|Submit| D["Go / Gin API"]
  D --> E["Check site assignment and recalculate"]
  E --> F["PostgreSQL transaction with tenant scope"]
  F --> G{"Space still available?"}
  G -->|Yes| H["Commit all allocations"]
  G -->|No| I["Roll back and refresh inventory"]
  I --> A
```

## Two branches can share an address

Suppose two independent customers both use 10.0.0.0/24. A global uniqueness rule would reject the second customer. The inventory needs to consider both the organisation and routing context when checking for overlaps. Two sites connected to the same routed network could conflict even if they have different site IDs.

## Two engineers can see the same free block

Both engineers might preview a plan before either saves it. A proposed write path would lock the parent allocation record, recheck current reservations within that transaction and commit the entire plan together. All writers for that parent would have to follow the same protocol. A stale request should receive a conflict and a fresh preview. PostgreSQL row-level security would separately restrict which tenant rows the application can access.

## Limits of the example

The demo uses one empty documentation prefix, 192.0.2.0/24. Counts include gateways. It assumes ordinary broadcast LANs and excludes /31 links, /32 routes, IPv6 and existing reservations. A partially occupied network requires a search for aligned free intervals. Total free space alone cannot establish whether a block fits.

A useful integration test would start two requests for the same free block in the same routing context and verify that exactly one commits. A second test would repeat the reservation in isolated customer contexts and verify that both succeed. These are proposed database tests, separate from the JavaScript tests in this repository.
