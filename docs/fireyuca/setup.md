---
title: Set up FireYuca
description: Set up FireYuca step by step, from checking that your validator can connect to its first session with the builder.
sidebar_label: Set up
---

# Set up FireYuca

Follow these steps in order. The other pages are the reference for each piece.

## 1. Check that your validator can connect

There is nothing to sign up for: the builder admits your validator by itself. Its firewall accepts the client only from
the IPv4 address your validator advertises in gossip. Check that the client connects from that address, as in
[Who can connect](../general/joining.md#address).

## 2. Download the binary

Download the current release and check its checksum, as in [Install](./install.md). Put it on your validator host, and
keep the binary you run now to go back to.

## 3. Add the client to the config

Moving from Agave: start from the [example config](./configuration.md#example-config) instead. It already holds
everything below, and each key names the Agave flag it replaces. Then go to [step 4](#4-open-the-network).

Add this to the config you run Firedancer with today. If your config already sets one of these keys, change it there
instead: boot refuses a key set twice (`duplicate key`).

```toml
[tiles.yucacl]
    enabled = true
    builders = [ "<builder>:18200" ]
```

The client also needs `[layout] enable_block_production = true`, the default. The other keys and their defaults are
in [Configuration](./configuration.md).

Keep your `[tiles.bundle]` as you run it today. If your config still sets `[consensus] alpenglow`, remove it: this
release runs Alpenglow only and ignores the key with a warning. If you set `[layout] affinity` by hand, add one CPU for
the `yucacl` tile ([Configuration](./configuration.md#cpu-affinity)).

Check the memory the config needs, the client included:

```bash
./firedancer-linux-amd64 mem --config /path/to/config.toml
```

## 4. Open the network

Open the outbound paths in [Who can connect](../general/joining.md#network).

Moving from Agave: Firedancer does not use `--dynamic-port-range`. Open inbound the ports in the
[example config](./configuration.md#example-config): UDP gossip (8001, also TCP), TPU (9001, 9007), shreds (8003),
repair (8701, 8702) and votes (8004).

With a Firedancer hot spare, open TCP 8010 between the two machines: failover uses it to hand the identity over
([Hot spare](./hot-spare.md)).

## 5. Start the validator

:::danger[Run your identity on one machine]
Run this identity on one machine only: two machines running it can both vote and produce blocks as it. If a spare already
runs with it, move the spare to its own identity first ([Hot spare](./hot-spare.md)).
:::

Moving from Agave, outside your leader slots: stop Agave, then copy its vote history into `[paths] vote_history`,
owned by `[user]`. Firedancer reads the same file. Without it Firedancer boots as if the identity never voted
(`vote history file ... does not exist, creating it`).

:::danger[Copy the vote history and disable Agave]
Without Agave's vote history, Firedancer can vote again on slots Agave already voted on. Disable Agave's unit
(`sudo systemctl disable agave-validator`), or a reboot starts both with the same identity.
:::

```bash
sudo systemctl stop agave-validator
cp /path/to/ledger/vote_history-<identity pubkey>.bin /path/to/vote_history/
chown sol: /path/to/vote_history/vote_history-<identity pubkey>.bin
```

```bash
sudo ./firedancer-linux-amd64 configure init all --config /path/to/config.toml
sudo ./firedancer-linux-amd64 run --config /path/to/config.toml
```

`configure init all` reserves the huge and gigantic pages and sets the sysctls. If you start Firedancer by hand, run it
again after every reboot and after a release or config change that changes the pages. The systemd unit below runs it
before each start; use it instead of starting by hand:

```ini title="/etc/systemd/system/firedancer.service"
[Unit]
Description=FireYuca (Firedancer with the Yuca leader client)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=root
ExecStartPre=/path/to/firedancer-linux-amd64 configure init all --config /path/to/config.toml
ExecStart=/path/to/firedancer-linux-amd64 run --config /path/to/config.toml
LimitNOFILE=1024000
LimitMEMLOCK=infinity
TimeoutStopSec=120

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable firedancer
sudo systemctl start firedancer
```

If boot stops, the message says why ([Troubleshooting](./troubleshooting.md)).

## 6. Check the session

```bash
sudo ./firedancer-linux-amd64 get-yucacl --config /path/to/config.toml
```

Expect `state0=healthy`, `active=0` and `tpu_advert=builder`. The full output and the log lines to expect are in
[Check it works](./check.md).
