---
title: Endpoints
description: The Yuca builder's address, the one your client connects to.
---

| Location | Builder | Shred receivers |
| --- | --- | --- |
| Frankfurt | `104.204.141.147:18200` | Sent by the builder over the session |

Set it in your client:

- FireYuca: `builders = [ "104.204.141.147:18200" ]` in `[tiles.yucacl]` ([Set up FireYuca](../fireyuca/setup.md)).
- AgaveYuca: `--yuca-builders 104.204.141.147:18200` ([Set up AgaveYuca](../agaveyuca/setup.md)).

The builder accepts a connection only from your validator's IPv4 gossip address, and drops anything else without an
answer. [Who can connect](./joining.md) has how to check that address.

You do not set the shred receivers anywhere: the builder sends their addresses when your session opens, and the client
sends your shreds there while the builder is active. Let your validator's outbound UDP reach them, as it already does
for the cluster.
