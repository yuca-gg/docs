---
title: How a leader slot works
description: The session between your validator and the builder, what happens in each of your leader slots, and how the session is secured.
---

## The session

Your validator keeps one session with the builder, at all times. A session is a TCP connection to the builder's
YucaApi port (18200 by default) carrying gRPC.

When a session opens, the builder sends a challenge and your validator signs it with its identity key. The builder
checks that it admits that identity ([Who can connect](../run/joining.md)). After that, the two exchange
heartbeats: the builder sends one every 2 s, and a session with no heartbeat from the builder for 6 s, or that waits
5 s for an answer to a call, closes and reconnects after a randomized backoff of 0.125 s to 1 s.

The builder is either **active** (it builds) or on **standby** (it holds the session and does not build).

## A leader slot

```mermaid
sequenceDiagram
    participant V as Your validator
    participant B as Active builder
    participant C as Cluster
    Note over V: Leader slot opens
    V->>B: Leader state (slot, parent, time left)
    C->>B: Transactions to your TPU (the builder's, in gossip)
    B->>V: Batches of transactions, in order
    V->>V: Execute each batch, atomically
    V->>B: A result for each batch
    V->>C: Shreds of the block
    V->>B: The same shreds
```

1. When your leader slot opens, your validator sends the builder the slot's leader state: the slot, its parent and
   how much time is left in the block. It sends an update at most every 5 ms when the state changes.
2. The builder sends batches of transactions. Your validator runs them in the order they came, each batch whole or
   not at all.
3. Each batch gets one answer at most: committed, failed, or refused (it came after the slot ended, or it did not fit
   the block).
4. Your validator shreds the block and sends the shreds to the cluster, and to the builder.

With a Block Engine connected, your validator runs the tip crank first in each slot the builder owns, as it does
today, and forwards the Block Engine's bundles to the builder. The builder does not take the block until the Block
Engine has reported a block builder, because the tip crank needs it.

What happens when the builder is down, goes away mid-slot or runs late is in [Fallback](./fallback.md).

## Security

The session is plaintext gRPC over TCP, with no TLS on either side. Your identity's signature authenticates your
validator when a session opens. Nothing authenticates the builder or protects the traffic after that, so let the
client's traffic out only to the builder's address, over a path you trust.

The builder refreshes who it admits about every minute, from the cluster's own data. Its firewall lets TCP 18200 in
only from the IPv4 gossip addresses of the validators it admits, and drops everything else without an answer. A
connection that gets through must then prove it holds the key of one of those validators. When the builder stops
admitting a validator, it ends that validator's session.
