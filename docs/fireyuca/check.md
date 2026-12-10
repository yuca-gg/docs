---
title: Check FireYuca works
description: "How to tell FireYuca works: what get-yucacl prints, the log lines to look for, and what other nodes see."
sidebar_label: Check it works
---

# Check FireYuca works

## `get-yucacl`

```bash
sudo ./firedancer-linux-amd64 get-yucacl --config /path/to/config.toml
```

A working client prints:

```
enabled=true
url0=203.0.113.10:18200
addr0=203.0.113.10:18200
state0=healthy
standby0=false
url1=(unset)
active=0
tpu_advert=builder
tpu=<builder TPU ip:port>
tpu_fwd=<builder TPU forward ip:port>
```

| Field | Meaning |
| --- | --- |
| `enabled` | `false` while `set-yucacl --disable` holds the client off |
| `url0`, `addr0` | The builder as configured and as resolved. `url1` is always `(unset)`; ignore it |
| `state0` | `disconnected`, `connecting`, `authenticating`, `live` (identity accepted) or `healthy` (live, builder config received). It should be `healthy` |
| `standby0` | `true` when the builder's last heartbeat said standby |
| `active` | `0` while the builder is active and builds your leader slots, `none` otherwise |
| `tpu_advert` | The TPU gossip advertises: `builder`, `pending` (handed to gossip, not taken yet) or `own` |
| `tpu`, `tpu_fwd` | The base ports the builder gave, or `own`. Gossip advertises the QUIC ports, 6 higher |

With `[tiles.bundle]`, `active=none` with `state0=healthy` and `standby0=false` means the Block Engine has not
reported a block builder yet.

## The log

These lines mean it works. The second comes only with `[tiles.bundle]`.

```
yucacl: session with the primary builder 203.0.113.10:18200 live, active
yucacl: the Block Engine reported a block builder
yucacl: building with the primary builder 203.0.113.10:18200, from the next leader slot
yucacl: advertising the builder's TPU <ip:port>, forwards <ip:port>
yucacl: the builder 0 builds the block, from the next leader slot pack opens
```

The log file (`[log] path`) then holds one INFO line per leader slot:

```
yucacl: slot <slot>: <n> builder transactions, the first <t> us from its end
```

`<t>` is negative when the first transaction came before the slot's end. A slot the builder sent nothing for logs
`yucacl: slot <slot>: no builder transaction`.

## From outside

RPC `getClusterNodes` shows your node's `clientId` as `FireYuca` on nodes whose software knows client ID 17, and
`Unknown(17)` on older ones. While the builder is active, your node's `tpuQuic` and `tpuForwardsQuic` there are the
builder's.

For the metrics to watch, see [Metrics](./metrics.md#health).
