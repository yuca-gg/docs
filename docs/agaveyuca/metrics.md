---
title: AgaveYuca metrics
description: The AgaveYuca datapoints to alert on, and a reference for the datapoints the client writes.
sidebar_label: Metrics
---

# AgaveYuca metrics

The client writes its datapoints every second, wherever `SOLANA_METRICS_CONFIG` sends your validator's metrics today,
and to the log as `datapoint: yuca_client ...` lines.

## Health

Counter fields are counts over the last second, not running totals: sum
them over time in your dashboard. `yuca_client-session` and
`yuca_client-disconnect` carry a `session` tag, `primary` for the
builder. On a hot spare whose Block Engine refuses its identity,
`healthy` and `block_owned` stay `false`.

| Datapoint and field | Healthy | Alert when |
| --- | --- | --- |
| `yuca_client` `enabled` | `true` | `false` and you did not run `set-yuca-config --disable` |
| `yuca_client` `healthy` | `true`: the builder is active | `false` for more than a minute while `enabled` is `true` |
| `yuca_client` `block_owned` | `true`: the active builder has the block | `false` for more than a minute while `healthy` is `true` |
| `yuca_client-session` `state` | `healthy` | Anything else for more than a minute |
| `yuca_client-disconnect` `auth_fail` | `0` | Above `0` |
| `yuca_client-disconnect` `stream_end` | `0` | Above `0` |

While the builder is active:

| Datapoint | Field | Healthy |
| --- | --- | --- |
| `yuca_client` | `active` | `0` while the builder is active, `-1` otherwise |
| `yuca_client-session` | `state`, `role` | `healthy`, and `active` |
| `yuca_client-leader_state` | `sent` | Above 0 in the seconds of each leader slot the builder owns (each datapoint counts the last second) |
| `yuca_client-batch` | `healthy_slot_fresh` | 1 in the second each owned leader slot ends; `healthy_slot_no_fresh` counts a slot the builder owned and sent nothing for by its end |
| `yuca_client-result` | `committed` | Above 0 during owned leader slots: batches ran and their results went back |

## Reference

Datapoints every second: `yuca_client` (enabled, healthy, block owned, takeover,
`takeover_deferred`: the leader slots a takeover waited for, their bank open on the stock path),
`yuca_client-session` and `yuca_client-disconnect` (per session: state, role, round trip,
heartbeats, config age), `yuca_client-leader_state`, `yuca_client-batch` (batches and their
arrival against the slot's end), `yuca_client-result`, `yuca_client-bundle`,
`yuca_client-bundle_stream`, `yuca_client-tpu`, `yuca_leader_state` and
`yuca-bundle_stage`.

`yuca_client-batch` counts `healthy_slot_fresh` and `healthy_slot_no_fresh`, the leader slots the
builder owned to their end, with a batch by their end or without. A slot the stock path keeps at
a takeover, and one handed back to your validator, is in neither.

`yuca_client-result` counts the results sent back by kind. `scheduling_error` is all the
scheduling errors, and each is counted again by reason: from the scheduler `poh_timeout`,
`outside_leader_slot_bam` and `container_full_bam`; answered by the client itself, the batch never
handed to the scheduler, `outside_leader_slot_not_active` (its builder is not active),
`container_full_not_owned` (the block is not the builder's yet) and `container_full_no_room` (the
scheduler had no room).

A result can be dropped, its batch never answered, in four places, each counted in
`yuca_client-result`:

| Drop reason | When it happens | Closes the session? |
| --- | --- | --- |
| `dropped_outbound` | The scheduler's channel of results to the client (100 000 results) is full or closed, whichever part answered: the scheduler, the receive path refusing outside the leader slot or with the container full, or the parser refusing the batch | No |
| `dropped_unknown` | The batch is one the client no longer tracks (it came at least 30 s before) | No |
| `dropped_stale` | The result is owed to a connection closed since (a reconnect, set-identity, the client disabled, or the builder moved with `set-yuca-config --url`), queued or still to come: a batch is answered only on the connection it came on | No |
| `dropped_full` | The session's queue of 2048 results is full, its stream not taking them | Only when the stream is up and its last try found it full (`result_dropped` in `yuca_client-disconnect`) |

A closed session reconnects after the backoff. Meanwhile the builder stops building, as at any disconnect, instead of
building on without the batch's outcome. A retired batch gets no result either (`retired` in `yuca_client-batch`).

