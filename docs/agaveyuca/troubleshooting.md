---
title: Troubleshooting AgaveYuca
description: AgaveYuca boot errors, log lines and states, what causes each, and how to fix it.
sidebar_label: Troubleshooting
---

# Troubleshooting AgaveYuca

Where a row says to write to [contact@yuca.gg](mailto:contact@yuca.gg), only the builder's operator can fix it.

| Symptom | Cause and fix |
| --- | --- |
| Boot stops: `Yuca conflicts with BAM` | Remove `--bam-url` |
| Boot stops: `Yuca conflicts with external scheduler bindings` | Remove `--enable-scheduler-bindings` |
| Boot stops: `` builder `...`: expected host:port, the builder speaks plaintext gRPC `` | Write the builder as `host:port`, without `http://` or `https://` |
| Boot stops: `cannot resolve it to an IPv4 address` or `one or two builders expected` | List the builder as `host:port`, with a name that resolves to IPv4 |
| `state0` never gets past `connecting`; log `yuca: disconnected from the primary builder ...: silence` | The builder's firewall drops your connection, or TCP 18200 does not get out. The firewall drops a connection from any address other than your validator's gossip address, and from a validator the builder does not admit. Check that the client connects from your gossip address, and your outbound firewall, as in [Who can connect](../general/joining.md#address). Expected on a spare until it takes your identity, and for a minute or two after the switch ([Hot spare](./hot-spare.md)). If all of that checks out, the builder may be down: write to contact@yuca.gg |
| `state0` never gets past `connecting`; log `yuca: connect to ... failed`, then `yuca: disconnected from the primary builder ...: connect_fail` | Something refused the connection: your own outbound firewall, or the builder's host with nothing listening on 18200. Check `--yuca-builders` and your firewall. If both are right, write to contact@yuca.gg |
| Log `signature does not verify`, then `yuca: disconnected from the ... builder ...: auth_fail` | The builder does not verify the proof this build signs. Write to contact@yuca.gg to ask which release the builder accepts |
| Log `every session slot is taken`, then `yuca: disconnected from the ... builder ...: auth_fail` | The builder holds its 64 sessions ([Who can connect](../general/joining.md#sessions)). The client tries again within a second and gets in once a session ends. Your validator builds its own blocks until then |
| Log `validator is not in the allowlist`, then `yuca: disconnected from the ... builder ...: auth_fail` | This machine connects from an address the builder lets in, under an identity the builder does not admit. Expected on a machine that just gave up your identity: gossip still shows your identity at its address until the builder's next refresh, within a minute or two, and its connection is dropped after that. If your validator is newly admitted, this clears within a minute or two |
| Log `removed from the allowlist`, then `yuca: disconnected from the ... builder ...: stream_end` | The builder no longer admits your identity. The firewall drops your reconnects after that |
| Log `replaced by a newer session of this validator`, then `yuca: disconnected from the ... builder ...: stream_end` | Another machine connected with your identity. Run it on one machine only, see [Hot spare](./hot-spare.md) |
| `active=none`; log `yuca: no block builder from the Block Engine: the tip crank cannot run, so no builder takes the block` | Your Block Engine has not reported a block builder. Check `--block-engine-url` and the Block Engine lines in your log. Your validator builds its own blocks until it does. On a spare, `block engine permission denied. not on leader schedule. ignore if hot-spare.` is expected |
| `active=none`; log `yuca: the primary builder ... gave no usable TPU` | The builder sent a TPU your validator cannot advertise, so it does not build. Write to contact@yuca.gg |
| `get-yuca-config` fails: `admin.rpc does not exist` | The validator is not running, or `--ledger` is not its ledger directory |
| `get-yuca-config` or `set-yuca-config` fails: `Yuca is not running: the validator started without --yuca-builders` | Add `--yuca-builders` to the start script and restart |
| `set-bam-config` fails: `BAM conflicts with Yuca` | Expected: the client and BAM do not run together |

