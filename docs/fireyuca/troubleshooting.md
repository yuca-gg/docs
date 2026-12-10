---
title: Troubleshooting FireYuca
description: FireYuca boot errors, log lines and states, what causes each, and how to fix it.
sidebar_label: Troubleshooting
---

# Troubleshooting FireYuca

Where a row says to write to [contact@yuca.gg](mailto:contact@yuca.gg), only the builder's operator can fix it.

| Symptom | Cause and fix |
| --- | --- |
| Boot stops: `` `tiles.yucacl.enabled` needs `layout.enable_block_production` `` | Set `[layout] enable_block_production = true` |
| Boot stops on another `tiles.yucacl` message | List the builder as `host:port`, without `https://`, and keep `bundle_streams` from 1 to 4 |
| Boot or `mem` stops: `auto layout cannot set affinity for tile ... because all the CPUs are already assigned` | The host has fewer CPUs than `affinity = "auto"` needs for this config |
| Boot stops: `Config file contains unrecognized key`, then `Failed to parse config file` | This release does not have the key it names. Remove it |
| Boot warns `ignoring deprecated config option` | The key it names does nothing in this release. Remove it |
| `state0` never gets past `connecting`; log `disconnected from the ... builder ...: no BuilderHeartBeat for 6 s` (`silence`) | The builder's firewall drops your connection, or TCP 18200 does not get out. The firewall drops a connection from any address other than your validator's gossip address, and from a validator the builder does not admit. Check that the client connects from your gossip address, and your outbound firewall, as in [Who can connect](../general/joining.md#address). Expected on a spare until it takes your identity, and for a minute or two after the switch ([Hot spare](./hot-spare.md)). If all of that checks out, the builder may be down: write to contact@yuca.gg |
| `state0` never gets past `connecting`; log `disconnected from the ... builder ...: the TCP connect failed` (`connect_fail`) | Something refused the connection: your own outbound firewall, or the builder's host with nothing listening on 18200. Check the address in `builders` and your firewall. If both are right, write to contact@yuca.gg |
| Log `refused the proof (...): signature does not verify`, then `the authentication failed` (`auth_fail`) | The builder does not verify the proof this release signs. Write to contact@yuca.gg to ask which release the builder accepts |
| Log `refused the proof (... gRPC status 8-resource exhausted): every session slot is taken`, then `the authentication failed` (`auth_fail`) | The builder holds its 64 sessions ([Who can connect](../general/joining.md#sessions)). The client tries again within a second and gets in once a session ends. Your validator builds its own blocks until then |
| Log `refused the proof (... gRPC status 7-permission denied): validator is not in the allowlist`, then `the authentication failed` (`auth_fail`) | This machine connects from an address the builder lets in, under an identity the builder does not admit. Expected on a machine that just gave up your identity: gossip still shows your identity at its address until the builder's next refresh, within a minute or two, and its connection is dropped after that. If your validator is newly admitted, this clears within a minute or two |
| Log `ended the session (... gRPC status 7-permission denied): removed from the allowlist`, then `the builder ended the session` (`stream_end`) | The builder no longer admits your identity. The firewall drops your reconnects after that |
| Log `ended the session (... gRPC status 10-aborted): replaced by a newer session of this validator`, then `the builder ended the session` (`stream_end`) | Another machine connected with your identity. Run it on one machine only, see [Hot spare](./hot-spare.md) |
| Log `yucacl: no block builder from the Block Engine: the tip crank cannot run, so no builder takes the block` | With `[tiles.bundle]`, your Block Engine connection has not reported a block builder yet. Check `[tiles.bundle]` and its log. Your validator builds its own blocks until it does |
| Log `yucacl: no builder session in the last 30 seconds`, every 30 s | The session is not healthy. The disconnect lines before it say why |
| `state0=healthy`, `standby0=true`, `active=none`; log `yucacl: no active builder` | The builder is on standby. Write to contact@yuca.gg |
| `get-yucacl` or `set-yucacl` fails: `the running validator has no yucacl tile` | The validator started without the client. Set `[tiles.yucacl] enabled = true` and restart |
| `yucacl_healthy_leader_slot` `no_fresh_work` grows, or log `yucacl: slot <slot>: no builder transaction` | The builder owned the slot and sent nothing by its end. Write to contact@yuca.gg with `yucacl_leader_state_delay_nanos` and the RTT gauges |
| `yucacl_slot_ingress` `first_after_end` or `pack_yucacl_batch_dropped` `outside_slot` grow | The builder's batches arrive after the slot ended. Write to contact@yuca.gg with the same metrics as above |
| `yucacl_bundle_dropped` or `yucacl_bundle_stream_full` grow | Block Engine bundles did not reach the builder. More `bundle_streams` help only if the builder allows them |
