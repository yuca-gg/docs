---
title: Glossary
description: The terms these docs use, in alphabetical order.
---

**Active.** The builder's state when it builds your leader slots. The other state is standby.

**AgaveYuca.** The Yuca client built into jito-solana. Gossip client ID 18. See [AgaveYuca](../agaveyuca/index.md).

**Alpenglow.** Solana's consensus protocol that replaces Tower BFT. FireYuca runs on Firedancer v26.11, which runs
Alpenglow only.

**Batch.** A group of transactions the builder sends your validator during a leader slot. Your validator runs a batch
whole or not at all, in the order the builder sent it, and answers it once at most: committed, failed or refused.

**Block Engine.** Jito's service that sends bundles to validators. With one connected, your validator forwards its
bundles to the active builder.

**Builder.** The Yuca block builder. It builds the block in the leader slots of the validators connected to it. Its
address is in [Endpoints](../run/endpoints.md).

**Bundle.** A group of transactions that runs in order and all together, sent by a Block Engine.

**Client.** The part of FireYuca or AgaveYuca that keeps the session with the builder. In FireYuca it is a tile,
`yucacl`.

**FireYuca.** Firedancer with the Yuca client. Gossip client ID 17. See [FireYuca](../fireyuca/index.md).

**Gossip address.** The IPv4 address gossip shows for your validator's identity. The builder accepts your client's
connection only from it.

**Heartbeat.** The message the builder sends every 2 s over the session. A session with no heartbeat for 6 s closes
and reconnects.

**Hot spare.** A second validator that runs under its own identity and takes yours when the first one stops. See the
hot spare page of your client: [FireYuca](../fireyuca/hot-spare.md) or [AgaveYuca](../agaveyuca/hot-spare.md).

**Identity.** Your validator's identity keypair. The client signs the builder's challenge with it when a session
opens.

**Leader slot.** A slot in which your validator produces the block. While the builder is active, it builds your
leader slots.

**Leader state.** What your validator sends the builder during a leader slot: the slot, its parent and how much time
is left in it.

**Session.** The connection between the client and the builder: plaintext gRPC over TCP 18200, kept at all times. The
builder holds at most 64.

**Shred.** A piece of a block, the unit your validator sends to the cluster.

**Shred receivers.** The builder's addresses for a copy of your shreds. The builder sends them when the session
opens, and the client sends your shreds there while the builder is active.

**Standby.** The builder's state when it holds the session and does not build. Your validator builds its own blocks.

**Tip crank.** The transactions that set up Jito tip payments at the start of a leader slot. They need the block
builder the Block Engine reports, so the builder takes the block only after the Block Engine has reported one.

**TPU.** The address a validator takes transactions on, as gossip advertises it. While the builder is active, gossip
advertises the builder's TPU as yours, and it goes back to your own 5 s after the builder goes away.

**YucaApi.** The gRPC protocol between the client and the builder, on TCP 18200.
