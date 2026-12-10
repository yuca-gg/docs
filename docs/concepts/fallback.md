---
title: Fallback
description: Who builds each leader slot when the builder is down, goes away in the middle of a slot or runs late, and when your TPU comes back.
---

Your validator always produces its block. What changes is who fills it: the builder, or your validator, as it
would without the client.

## Who builds a slot

Who builds a slot is settled when the slot opens. If the builder becomes active in the middle of a slot, it builds
from your next leader slot.

| Situation | What happens |
| --- | --- |
| The builder is not active when the slot opens (down, on standby, not yet authenticated, client turned off, or no block builder reported by the Block Engine yet) | Your validator builds the slot itself, as it would without the client |
| The builder goes away during the slot | The block comes back to your validator at once, and it builds the rest of the slot. The session reconnects after a backoff of at most 1 s |
| The builder is active but late | The slot holds only what the builder sent in time. Your validator does not fill it with its own transactions |

## Your TPU after a disconnect

Gossip keeps advertising the builder's TPU for 5 s after it goes away, so a short disconnect does not move it. After
5 s with no active builder, gossip advertises your own TPU again. Turning the client off by hand gives the TPU back at
once.
