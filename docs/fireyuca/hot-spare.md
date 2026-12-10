---
title: FireYuca hot spare
description: Run a FireYuca hot spare, and move your identity to it with Firedancer failover or by hand from or to Agave.
sidebar_label: Hot spare
---

# FireYuca hot spare

The builder keeps one session per identity and ends the older one, so two
machines running the same identity knock each other off. Whatever the
method, the machine giving up the identity leaves it before the other
machine takes it.

:::danger[Run your identity on one machine]
Never run your identity on two machines at once. Both can vote and
produce blocks as the identity.
:::

The spare runs the client enabled, with the same `builders`. While it
stands by, it runs an identity of its own: a keypair file
(`[paths] identity_key` points to an unstaked key), or a junk key made
in memory at each start (`[failover] boot_to_standby = true`, which the
Firedancer docs recommend, or a validator that gave its identity up
through failover). The builder admits neither, so its firewall drops
the spare's connection. Until the spare takes your
identity, `state0` never gets past `connecting`, and the log shows
this every 6 to 7 s:

```
yucacl: disconnected from the primary builder <ip>:18200: no BuilderHeartBeat for 6 s; reconnecting in <t> s
```

Leave the spare out of the session alerts in [Metrics](./metrics.md).

The spare cannot test its path to the builder before the switch. Check
instead that its outbound firewall lets TCP 18200 out, and that it
connects from the address it will show in gossip
([Address](../general/joining.md#address)).

An identity switch closes the session and reconnects under the new
identity at once (`yucacl: identity switched to <pubkey>, reconnecting`).
The builder lets the spare in once gossip shows your identity at the
spare's address and the builder's next check runs, once a minute: count
on one to two minutes after the switch. Until then the spare's
connection is dropped as above, and a leader slot that opens is built
by your validator. To have the builder build your next leader slot,
switch at least a few minutes before it.

## Between two Firedancer validators

Use Firedancer's failover. Each validator listens for the other on TCP
8010 (`[failover] listen_port`, on by default), so that port must be
open between the two machines. On the spare:

```bash
sudo ./firedancer-linux-amd64 failover promote /path/to/identity.json
```

The machine running the identity finishes any leader slot in progress,
switches to a junk key and hands its vote history over, and the spare
takes the identity. With `boot_to_standby`, leave the keypair out: the
spare takes the one in `[paths] identity_key`.

When the other machine is down, `failover takeover` takes the identity
without it. A takeover that cannot reach the other machine starts from
an empty vote history and skips every check on it. Read the
[failover guide](https://docs.firedancer.io/guide/failover.html) first.

:::danger[Take over only from a stopped machine]
If the other machine can still sign, both vote and produce blocks as the
identity. Run `failover takeover` only once it is stopped, and never on
both machines.
:::

:::danger[Restart without the identity]
Before you restart a machine that gave the identity up, set
`[failover] boot_to_standby = true` on it, or point its
`[paths] identity_key` at its own unstaked key. If it boots under the
identity while the other machine runs it, the duplicate instance check
stops the other machine.
:::

After a `failover takeover`, do the same on the machine that was down,
before it starts again.

## From or to an Agave validator

Move the identity by hand, outside your leader slots:

```bash
# 1. On the machine giving up the identity: switch to its own unstaked
#    identity. Firedancer leaves the identity's vote history as a .bak
#    in its [paths] vote_history ([paths] base when empty).
sudo ./firedancer-linux-amd64 set-identity --config /path/to/config.toml /path/to/own-identity.json
scp /path/to/vote_history/vote_history-<identity pubkey>.bin.bak spare:/tmp/vote_history-<identity pubkey>.bin

# 2. On a Firedancer spare: take the identity with that vote history.
sudo ./firedancer-linux-amd64 set-identity --config /path/to/config.toml \
    /path/to/identity.json --vote-history-file /tmp/vote_history-<identity pubkey>.bin
```

To an Agave spare: copy the `.bak` file into the spare's ledger
directory as `vote_history-<identity pubkey>.bin`, then run
`agave-validator --ledger /path/to/ledger set-identity /path/to/identity.json`
there. From an Agave validator: run `set-identity` to its own unstaked
key there, copy `/path/to/ledger/vote_history-<identity pubkey>.bin`
to the spare, then run step 2 above.

:::danger[Always pass the vote history]
Pass the vote history file, from a path outside the spare's
`[paths] vote_history`. Without it, the two machines can vote or lead
the same window.
:::

The Firedancer docs have the details under
[Manual failover](https://docs.firedancer.io/api/cli.html#manual-failover).

After the switch, run `get-yucacl` on the machine that took the
identity. With `[tiles.bundle]`, `active` stays `none` until its Block
Engine connection reports a block builder.

