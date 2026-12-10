---
title: Architecture
description: The parts of Yuca, the builder, the client and your validator, and every path between them.
---

Yuca has three parts. The builder runs on Yuca's servers. The client runs inside your validator, as a tile in FireYuca
(`yucacl`) and as part of the validator in AgaveYuca. Your validator does the rest as it always does.

```mermaid
flowchart LR
    S["Senders and RPCs"] -- "transactions to your TPU in gossip" --> B["Yuca builder"]
    E["Jito Block Engine"] -- bundles --> V["Your validator, with the client"]
    V -- "bundles" --> B
    V <-- "session: leader state, batches, results" --> B
    V -- shreds --> C["Cluster"]
    V -- "a copy of the shreds" --> B
```

## The builder

The builder builds the block in your leader slots. It takes transactions on its own TPU, which gossip advertises as
yours while the builder is active, and the bundles your validator forwards from its Block Engine. It sends your
validator the block as batches of transactions, in order, over the session.

The builder is either **active** (it builds) or on **standby** (it holds the session and does not build). It admits
validators by itself, and holds at most 64 sessions at once ([Who can connect](../run/joining.md)).

## The client

The client keeps the session with the builder, signs the builder's challenge with your identity key when a session
opens, and does nothing else with your keys. In your leader slots it sends the builder the slot's leader state, hands
the builder's batches to your validator's scheduler, and sends back a result for each batch. While the builder is
active it also points your TPU in gossip at the builder, forwards your Block Engine bundles to it, and sends it a
copy of your shreds.

The client listens on nothing. You can turn it off and on again at runtime, without a restart: `set-yucacl` in
FireYuca, `set-yuca-config` in AgaveYuca ([FireYuca operations](../fireyuca/operations.md),
[AgaveYuca operations](../agaveyuca/operations.md)).

## Your validator

Your validator executes each batch, each one whole or not at all, produces the block, signs its shreds and sends them
to the cluster. When the builder is not active, it builds its own block as it would without the client
([Fallback](./fallback.md)).

## Every path

| Path | From | To | Over | When |
| --- | --- | --- | --- | --- |
| Session | The client | The builder, TCP 18200 | Plaintext gRPC, from your gossip address | At all times |
| Leader state | The client | The builder | The session | In your leader slots, at most every 5 ms when it changes |
| Batches | The builder | The client | The session | In the leader slots the builder owns |
| Results | The client | The builder | The session | One for each batch at most |
| Transactions | Senders, RPCs and peers | The builder's TPU | The TPU address gossip advertises for you | While the builder is active |
| Bundles | Your Block Engine, through your validator | The builder | gRPC streams to the builder | While the builder is active, with a Block Engine connected |
| Shreds | Your validator | The builder's shred receivers, which the builder sends over the session | UDP | While the builder is active |

The client opens both outbound paths itself: TCP 18200 to the builder and UDP to its shred receivers. Nothing in
Yuca connects to your validator.
