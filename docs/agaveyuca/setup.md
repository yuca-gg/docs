---
title: Set up AgaveYuca
description: Set up AgaveYuca step by step, from checking that your validator can connect to its first session with the builder.
sidebar_label: Set up
---

# Set up AgaveYuca

Follow these steps in order. The other pages are the reference for each piece.

## 1. Check that your validator can connect

There is nothing to sign up for: the builder admits your validator by itself. Its firewall accepts the client only from
the IPv4 address your validator advertises in gossip. Check that the client connects from that address, as in
[Who can connect](../general/joining.md#address).

## 2. Install the binary

Download the current release, or build it, as in [Install](./install.md). Keep the jito-solana binary you run now to go
back to.

## 3. Add the client's flags

Add these two flags to the command line you run jito-solana with today:

```bash
--yuca-builders <builder>:18200
--yuca-bundle-streams 1
```

Keep your Block Engine and tip flags: the client needs them. Remove
`--bam-url` and `--enable-scheduler-bindings` if you have them: the
validator refuses to start with either.

## 4. Open the network

Open the outbound paths in [Who can connect](../general/joining.md#network).
Nothing new inbound.

## 5. Restart the validator

:::danger[Run your identity on one machine]
Run this identity on one machine only: two machines running it can both
vote and produce blocks as it. If a spare already runs with it, move the
spare to its own identity first ([Hot spare](./hot-spare.md)).
:::

If you plan a hot spare, point
`--identity` at a link before this restart, as the hot spare page
describes, so a later restart comes back with the identity the machine
runs.

Restart with the new binary and flags, outside your leader slots:

```bash
agave-validator --ledger /path/to/ledger exit
```

It waits for a restart window (by default no leader slot in the next
1500 slots, 10 minutes at 400 ms slots, and at most 5% of stake
delinquent), the validator exits, and your service manager starts it
again. If boot stops, the log says why
([Troubleshooting](./troubleshooting.md)).

## 6. Check the session

As the user that runs the validator:

```bash
agave-validator --ledger /path/to/ledger get-yuca-config
```

Expect `state0=healthy`, `active=0`, and `tpu` set to the builder's TPU. The full output and the log lines to expect
are in [Check it works](./check.md).
