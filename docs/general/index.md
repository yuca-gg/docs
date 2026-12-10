---
slug: /
sidebar_position: 1
title: What Yuca is
description: Yuca is a block builder for Solana validators. In your leader slots it schedules the block, and your validator executes and shreds it.
---

# What Yuca is

Yuca is a block builder for Solana validators. In your leader slots the Yuca builder schedules the block, and your
validator executes it, shreds it and sends it to the cluster as it always does. Outside your leader slots your
validator votes and replays as before, but while the builder is active your TPU in gossip is the builder's (see
below).

Yuca's aim is block building anyone can check from outside: an open builder and auction, and after each block a
record of its bids and winners that anyone can rerun. Why Yuca exists, how its auction works and how it compares to
other builders are on the [Yuca site](https://yuca.gg/docs). These docs cover running a client.

You run Yuca by running one of its validator clients: your usual validator, plus a client that keeps a session with
the builder.

| Client | Built on | How you turn it on |
| --- | --- | --- |
| [FireYuca](../fireyuca/index.md) | Firedancer `v26.11.3` (full Firedancer, Alpenglow) | `[tiles.yucacl]` in the config |
| [AgaveYuca](../agaveyuca/index.md) | jito-solana `v4.5.0-jito` | `--yuca-builders` on the command line |

Both speak the same protocol to the same builder. Pick the one that matches the validator you run today. If you run
Agave and want to move to Firedancer, pick FireYuca: its [setup guide](../fireyuca/setup.md) and example config cover
the move from Agave.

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
  your validator at once.
- **Your keys.** Your keys stay on your host. The client needs only your identity key, which signs the builder's
  challenge when a session opens. It opens no listening port.
- **Your votes, stake, tips and commission.** They work as they do today.

## Where to go next

- [How a leader slot works](./how-it-works.md): what the builder does in your leader slots, and what happens when it
  is down or late.
- [Who can connect](./joining.md): the address to connect from, the session limit, and the network the client needs.
- Then the setup guide for your client: [FireYuca](../fireyuca/setup.md) or [AgaveYuca](../agaveyuca/setup.md).
