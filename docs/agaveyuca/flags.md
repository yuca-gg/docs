---
title: AgaveYuca flags
description: The AgaveYuca command-line flags, and the admin RPC commands that change the client at runtime.
sidebar_label: Flags
---

# AgaveYuca flags

Add the client's flags to the command line you run jito-solana with
today. Set `--yuca-builders` to the builder's address ([Who can connect](../general/joining.md#connect)):

```bash
--yuca-builders <builder>:18200
```

| Flag | Default | What it does |
| --- | --- | --- |
| `--yuca-builders HOST:PORT` | Not set: the client does not run | Runs the client against the builder. Plaintext gRPC, so no `http://` or `https://`. A name is resolved to IPv4 once, at boot |
| `--yuca-bundle-streams 1..4` | `1` | Streams the builder session opens for the forwarded Block Engine bundles. Needs `--yuca-builders` |

## Runtime control

Through the admin RPC, on the validator's host, as the user the validator runs as:

```bash
agave-validator --ledger /path/to/ledger get-yuca-config
agave-validator --ledger /path/to/ledger set-yuca-config [--enable|--disable] [--url host:port]
```

- `--disable` closes the session and connects none until `--enable`: your validator takes the
  block back and gossip advertises your own TPU at once, without the 5 s grace period. `--enable`
  connects again at once.
- `--url` moves the builder to a new address and reconnects its session at once. A `--url` equal
  to the current one reconnects.
- `set-yuca-config` changes all or nothing and prints the state `get-yuca-config` prints. A change
  lasts until the next restart, which takes `--yuca-builders` again.
- Both fail with `Yuca is not running: the validator started without --yuca-builders` on a
  validator started without the flag: Yuca mode is fixed at startup.
- BAM stays off: `set-bam-config --bam-url <url>` is refused with `BAM conflicts with Yuca`.
  `set-block-engine-config` and `set-relayer-config` work as in jito-solana.

