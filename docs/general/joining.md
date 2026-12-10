---
sidebar_position: 3
title: Who can connect
description: "Any validator can connect to the Yuca builder: the address to connect from, the session limit and the network the client needs."
---

# Who can connect

Any validator can connect to the builder. There is nothing to sign up for and nothing to send: run one of the clients
and point it at the builder. The builder admits validators by itself. It refreshes who it admits when it boots and about
every minute after that.

## Address

The builder's firewall lets TCP 18200 in only from the IPv4 gossip address of each validator it admits, as
`getClusterNodes` reports it. Your client must connect from the address gossip shows for your identity. A connection
from any other address is dropped without an answer, and so is any connection over IPv6.

Check both on the validator's host:

```bash
solana gossip | grep <identity pubkey>   # the IP gossip shows for your identity
ip route get <builder IP>                # src: the address the client connects from
```

Behind NAT, the builder sees your public address, which `ip route` does not show. It must be the gossip address too.

When gossip shows your identity at a new address, after an identity switch for example, the builder lets the new
address in at its next refresh, once the new address has reached it through gossip.

## Connect

Set the builder in your client as `<builder address>:18200`. The setup guide of your client has the steps:
[FireYuca](../fireyuca/setup.md) or [AgaveYuca](../agaveyuca/setup.md).

:::caution[Pending]
The builder's public address, and what a validator earns from running Yuca. To be written.
:::

## Sessions

The builder holds at most 64 sessions at once, first come, first served. When all 64 are taken, it refuses your
validator with `RESOURCE_EXHAUSTED` (`every session slot is taken`), and your client tries again within a second until
a session ends. The builder never ends a session to make room for another. Until your validator has a session, it
builds its own blocks.

## Network

The client listens on nothing. It needs two outbound paths:

| Direction | Protocol | To | For |
| --- | --- | --- | --- |
| Out | TCP | The builder, port 18200, from your gossip address | The session, kept at all times |
| Out | UDP | The builder's shred receivers, whose addresses the builder sends over the session | A copy of your shreds while the builder is active |

A validator's outbound UDP is normally open already, since it sends shreds and votes to the whole cluster.

To connect, follow the setup guide for your client: [Set up FireYuca](../fireyuca/setup.md) or [Set up AgaveYuca](../agaveyuca/setup.md).

## Contact

To reach the team that runs the builder, write to [contact@yuca.gg](mailto:contact@yuca.gg).
