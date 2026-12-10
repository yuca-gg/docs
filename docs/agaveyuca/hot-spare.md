---
title: AgaveYuca hot spare
description: Run an AgaveYuca hot spare, and move your identity to it with set-identity.
sidebar_label: Hot spare
---

# AgaveYuca hot spare

The builder keeps one session per identity and ends the older one, so two
machines running the same identity knock each other off. Whatever the
method, the machine giving up the identity leaves it before the other
machine takes it.

:::danger[Run your identity on one machine]
Never run your identity on two machines at once. Both can vote and
produce blocks as the identity.
:::

The spare runs with its own unstaked identity, your vote account's
authorized voter as `--authorized-voter`, and the client enabled.
`set-identity` refuses to move from one staked identity to another, so
the spare's own identity must hold no stake. The builder does not admit
that identity, so its firewall drops the spare's connection. Until the spare takes
your identity, `state0` never gets past `connecting`, and the log shows
this every 6 to 7 s:

```
yuca: disconnected from the primary builder <builder>:18200: silence; reconnecting in <t>
```

Leave the spare out of the session alerts in [Metrics](./metrics.md).
The spare cannot test its path to the builder before the switch. Check
instead that its outbound firewall lets TCP 18200 out, and that it
connects from the address it will show in gossip
([Address](../general/joining.md#address)).

Point `--identity` at a link to the identity the machine runs, so a
restart comes back with the same one. `/path/to/identity.json` must be
that link, never a key file: `ln -sf` replaces whatever is there. To
move the identity, outside your leader slots:

```bash
# 1. On the machine giving up the identity: switch to its own identity,
#    and point its link there.
agave-validator --ledger /path/to/ledger set-identity /path/to/own-identity.json
ln -sf /path/to/own-identity.json /path/to/identity.json

# 2. Copy the vote history to the spare, from ledger to ledger.
scp /path/to/ledger/vote_history-<identity pubkey>.bin spare:/path/to/ledger/

# 3. On the spare: take the identity, and point its link there.
agave-validator --ledger /path/to/ledger set-identity /path/to/staked-identity.json
ln -sf /path/to/staked-identity.json /path/to/identity.json
```

:::danger[Always copy the vote history]
Copy the vote history before the spare takes the identity. Without it,
the two machines can vote on conflicting forks.
:::

`set-identity` refuses to take the identity without it
(`Unable to load vote history file for identity ...`).

The client reconnects under the new identity at once
(`yuca: identity switched to <pubkey>, reconnecting`). The Block Engine
connection follows within about 5 s (the Block Engine stage retries
every 5 s). The builder lets the spare in once gossip shows your
identity at the spare's address and the builder's next check runs, once
a minute: count on one to two minutes after the switch. A leader slot
that opens before both are up is built by your validator. To have the
builder build your next leader slot, switch at least a few minutes
before it.

After the switch, run `get-yuca-config` on the machine that took the
identity. `active` stays `none` until its Block Engine connection
reports a block builder.

