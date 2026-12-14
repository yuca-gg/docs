---
slug: /
title: Introduction
description: Yuca is a block builder for Solana validators. In your leader slots it builds the block, and your validator executes and shreds it.
---

Your validator still executes the block, shreds it and sends it to the cluster as it always does. Outside your leader
slots it votes and replays as before, but while the builder is active your TPU in gossip is the builder's (see
below).

:::tip[Run Yuca on your validator]
Any validator can connect, with nothing to sign up for. Install the client for the validator you run and follow its
setup guide: [Set up FireYuca](./fireyuca/setup.md) or [Set up AgaveYuca](./agaveyuca/setup.md).
:::

## How Yuca works

```mermaid
flowchart LR
    S["Senders and RPCs"] -- "transactions to your TPU in gossip" --> B["Yuca builder"]
    E["Jito Block Engine"] -- bundles --> V["Your validator, with the client"]
    V -- "bundles" --> B
    V <-- "session: leader state, batches, results" --> B
    V -- shreds --> C["Cluster"]
    V -- "a copy of the shreds" --> B
```

- **The builder** builds the block in your leader slots, from the transactions sent to your TPU and the bundles your
  Block Engine sends you. It runs in Frankfurt ([Endpoints](./run/endpoints.md)).
- **The client** runs inside your validator. It keeps a session with the builder, takes the builder's batches in your
  leader slots, and points your TPU in gossip at the builder while the builder is active.
- **Your validator** executes every batch, produces the block, signs its shreds and sends them to the cluster.

[Architecture](./concepts/architecture.md) has each path, and [How a leader slot works](./concepts/how-it-works.md)
walks through one slot.

## Pick a client

Both clients speak the same protocol to the same builder. Pick the one that matches the validator you run today.

| Client | Built on | How you turn it on |
| --- | --- | --- |
| [FireYuca](./fireyuca/index.md) | Firedancer `v26.11.4` (full Firedancer, Alpenglow) | `[tiles.yucacl]` in the config |
| [AgaveYuca](./agaveyuca/index.md) | jito-solana `v4.5.0-jito` | `--yuca-builders` on the command line |

If you run Agave and want to move to Firedancer, pick FireYuca: its [setup guide](./fireyuca/setup.md) and example
config cover the move from Agave.

## What changes in your validator

- **Your leader slots.** While the builder is active, it decides what goes in your block. Your validator still
  executes every transaction, produces the block and signs its shreds.
- **Your TPU.** While the builder is active, gossip advertises the builder's TPU as yours, so the cluster sends your
  transactions to the builder. Your Block Engine bundles are forwarded to it too. What still reaches your own TPU in
  that time is dropped. Senders that take your TPU from gossip, your own RPC and stake-weighted QoS peers included,
  reach the builder instead.
- **Your shreds.** Your validator also sends its shreds to the active builder's shred receivers, on top of what it
  sends the cluster.
- **Your gossip client ID.** The clients announce their own IDs: 17 for FireYuca, 18 for AgaveYuca. They do this with
  the client on or off.

## What does not change

- **Block production.** Your validator always produces its block. When the builder is not active, it builds its own
  block, as it would without the client. If the builder drops out in the middle of a slot, the block comes back to
  your validator at once ([Fallback](./concepts/fallback.md)).
- **Your keys.** Your keys stay on your host. The client needs only your identity key, which signs the builder's
  challenge when a session opens. It opens no listening port.
- **Your votes, stake, tips and commission.** They work as they do today.

## Get started

- [Who can connect](./run/joining.md): the address to connect from, the session limit, and the network the client
  needs.
- [Endpoints](./run/endpoints.md): the builder's address.
- The setup guide for your client: [FireYuca](./fireyuca/setup.md) or [AgaveYuca](./agaveyuca/setup.md).
- [FAQ](./reference/faq.md): short answers to what operators ask first.

## Source and contact

The clients are open source: [yuca-gg/fireyuca](https://github.com/yuca-gg/fireyuca) and
[yuca-gg/agaveyuca](https://github.com/yuca-gg/agaveyuca). For questions, or a problem only the builder side can fix,
write to [contact@yuca.gg](mailto:contact@yuca.gg).
