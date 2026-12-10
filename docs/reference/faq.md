---
title: FAQ
description: Short answers to what validator operators ask first about running Yuca.
---

## Do I need to sign up?

No. Any validator can connect, with nothing to sign up for and nothing to send. The client must connect from the IPv4
address gossip shows for your identity. See [Who can connect](../run/joining.md).

## Which client should I run?

The one that matches the validator you run today: [FireYuca](../fireyuca/index.md) on Firedancer,
[AgaveYuca](../agaveyuca/index.md) on jito-solana. If you want to move from Agave to Firedancer, FireYuca's
[setup guide](../fireyuca/setup.md) covers the move.

## What happens if the builder goes down?

Your validator builds its own blocks, as it would without the client. If the builder goes away in the middle of one of
your slots, the block comes back to your validator at once. Gossip advertises your own TPU again 5 s after the builder
goes away. See [Fallback](../concepts/fallback.md).

## What if the builder is late?

A slot the builder owns holds only what the builder sent in time. Your validator does not fill it with its own
transactions. See [Fallback](../concepts/fallback.md).

## Does the builder get my keys?

No. Your keys stay on your host. The client uses only your identity key, to sign the builder's challenge when a
session opens, and it opens no listening port.

## Do my votes, stake, tips or commission change?

No. They work as they do today. What changes is who fills your block and where your TPU points while the builder is
active. See [What changes in your validator](../index.md#what-changes-in-your-validator).

## Is the traffic encrypted?

No. The session is plaintext gRPC over TCP. Your identity's signature authenticates your validator when the session
opens; nothing authenticates the builder or protects the traffic after that. Let the client's traffic out only to the
builder's address, over a path you trust. See [Security](../concepts/how-it-works.md#security).

## Can I run AgaveYuca with BAM?

No. AgaveYuca connects to the Yuca builder in place of Jito's BAM connection. It refuses to start with `--bam-url` or
`--enable-scheduler-bindings`.

## Do I need a Block Engine?

On AgaveYuca, yes, as on any jito-solana validator. On FireYuca it is optional: without it the builder builds from its
own TPU only, with no Block Engine bundles and no tips. With a Block Engine connected, the builder takes the block only
once the Block Engine has reported a block builder, because the tip crank needs it.

## How many validators can connect at once?

The builder holds at most 64 sessions. When all are taken, your client tries again within a second until one ends,
and your validator builds its own blocks until then. See [Sessions](../run/joining.md#sessions).

## How do I turn it off?

At runtime, with no restart: `set-yucacl --disable` on FireYuca, `set-yuca-config --disable` on AgaveYuca. Your
validator takes the block back and advertises its own TPU at once. See the operations page of your client:
[FireYuca](../fireyuca/operations.md) or [AgaveYuca](../agaveyuca/operations.md).

## Can I keep a hot spare?

Yes. The spare runs under its own identity, which the builder does not admit, and connects within a minute or two
after it takes yours. See the hot spare page of your client:
[FireYuca](../fireyuca/hot-spare.md) or [AgaveYuca](../agaveyuca/hot-spare.md).

## Who do I contact?

Write to [contact@yuca.gg](mailto:contact@yuca.gg).
