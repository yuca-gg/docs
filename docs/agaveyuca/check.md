---
title: Check AgaveYuca works
description: "How to tell AgaveYuca works: what get-yuca-config prints, the log lines to look for, and what other nodes see."
sidebar_label: Check it works
---

# Check AgaveYuca works

## `get-yuca-config`

Run this as the user the validator runs as, since it talks to the admin socket in the ledger directory:

```bash
agave-validator --ledger /path/to/ledger get-yuca-config
```

A working client prints:

```
enabled=true
url0=203.0.113.10:18200
addr0=203.0.113.10:18200
state0=healthy
standby0=false
active=0
tpu=<builder TPU ip:port>
tpu_forwards=<builder TPU forward ip:port>
bundle_streams=1
```

| Field | Meaning |
| --- | --- |
| `enabled` | `false` while `set-yuca-config --disable` holds the client off |
| `url0`, `addr0` | The builder as given and as resolved |
| `state0` | `disconnected`, `connecting`, `authenticating`, `live` (identity accepted) or `healthy` (live, builder config received). It should be `healthy` |
| `standby0` | `true` when the builder's last heartbeat said standby |
| `active` | `0` while the builder is active and builds your leader slots, `none` otherwise |
| `tpu`, `tpu_forwards` | The TPU gossip advertises: the builder's while it builds and for 5 s after, your own otherwise. `unknown` until startup completes |
| `bundle_streams` | `--yuca-bundle-streams` |

`active=none` with `state0=healthy` and `standby0=false` means
the Block Engine has not reported a block builder yet, or the builder
gave no usable TPU ([Troubleshooting](./troubleshooting.md)).

## The log

These log lines mean it works:

```
yuca: the Block Engine reported a block builder
yuca: primary builder 203.0.113.10:18200 live, active
yuca: building with the primary builder 203.0.113.10:18200, from the next leader slot
```

Until the Block Engine reports a block builder, the log shows
`yuca: no block builder from the Block Engine: the tip crank cannot run, so no builder takes the block`.
Once the builder is active, each leader slot logs one line:

```
yuca: slot <slot>: <n> builder transactions, the first <us> us from its end
```

## From outside

RPC `getClusterNodes` shows your node's `clientId` as `AgaveYuca` on nodes whose software knows client ID 18, and
`Unknown(18)` on older ones.

For the metrics to watch, see [Metrics](./metrics.md).
