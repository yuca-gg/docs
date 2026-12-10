---
title: FireYuca metrics
description: The FireYuca metrics to alert on, and a reference for the client's metrics in Prometheus.
sidebar_label: Metrics
---

# FireYuca metrics

Prometheus serves the metrics at `http://127.0.0.1:7999/metrics` by default (`[tiles.metric]`). Each series carries
the tile that owns it: `kind="yucacl",kind_id="0"` for `yucacl_*`, `kind="pack"` for `pack_yucacl_*` and
`kind="motor"` for `motor_yucacl_*`. Counters end in `_total`; histograms are exported as `_bucket`, `_sum` and
`_count`.

```bash
curl -s http://127.0.0.1:7999/metrics | grep yucacl
```

## Health

| Metric | Healthy | Alert when |
| --- | --- | --- |
| `yucacl_enabled` | `1` | `0` and you did not run `set-yucacl --disable` |
| `yucacl_healthy` | `1`: the builder is active | `0` for more than a minute while `yucacl_enabled` is `1` |
| `yucacl_state{yucacl_session="primary"}` | `4` (healthy) | Below `4` for more than a minute |
| `yucacl_block_builder_reported` | `1` with `[tiles.bundle]` | `0` for more than a minute while `yucacl_bundle_tile` is `1` |
| `yucacl_disconnect_reason_total{yucacl_disconnect="auth_fail"}` | Flat | Any increase |
| `yucacl_disconnect_reason_total{yucacl_disconnect="stream_end"}` | Flat | Any increase |
| `yucacl_healthy_leader_slot_total{yucacl_healthy_slot="no_fresh_work"}` | Flat | It keeps growing: the builder owned slots and sent nothing for them |

Through each leader slot the builder owns:

| Metric | In a healthy slot |
| --- | --- |
| `yucacl_leader_state_total{yucacl_leader_state="sent"}` | Grows: the slot's state reached the builder |
| `yucacl_healthy_leader_slot_total{yucacl_healthy_slot="fresh_work"}` | Grows by one; `no_fresh_work` is a slot the builder owned and sent nothing for by its end |
| `pack_yucacl_batch_total{yucacl_batch_stage="landed"}` | Grows: batches executed, every transaction landed |
| `yucacl_result_sent_total{yucacl_result="committed"}`, `motor_yucacl_result_published_total` | Grow: their results went back |
| `yucacl_slot_last_ingress_lead_nanos` | How long before the slot's end its last batch came |

## Reference

Every metric of the client that a single-builder setup uses. `yucacl_*` are the yucacl tile's, `pack_*` pack's and
`motor_*` motor's. The names here leave out the `_total` suffix Prometheus adds to counters. The `yucacl_session`
label is `primary`, the session with your builder. Alert only on the `yucacl_session="primary"` series.

| Metric | Kind | Labels | Meaning |
|---|---|---|---|
| `yucacl_enabled` | gauge |  | 1 while the client runs, 0 while `set-yucacl --disable` holds it off (no session, the block and the TPU this validator's own) |
| `yucacl_state` | gauge | primary | State of the session: 0 disconnected (backing off), 1 connecting (TCP and HTTP/2), 2 authenticating, 3 live (the builder accepted the proof), 4 healthy (live, and its config came on this connection) |
| `yucacl_role` | gauge | primary | Role of the session: 0 down, 1 active, 2 standby |
| `yucacl_connect` | counter | primary | TCP connections established to the builder |
| `yucacl_disconnect` | counter | primary | Connections to the builder closed |
| `yucacl_disconnect_reason` | counter | connect_fail, io, silence, timeout, auth_fail, stream_end, keyswitch, control, result_dropped, result_gap | Connections to the builder closed, by reason |
| `yucacl_auth` | counter | ok, fail | Authentications, by outcome |
| `yucacl_heartbeat_tx` | counter | ok, fail | ValidatorHeartBeat messages: Ok written to the scheduler stream, Fail not taken by it (the next one 5 s later) |
| `yucacl_heartbeat_rx` | counter |  | BuilderHeartBeat messages decoded, from the builder |
| `yucacl_heartbeat_arrival_delta_primary_nanos` | histogram |  | The builder's BuilderHeartBeat time_sent_microseconds to its arrival, in nanoseconds; includes the clock offset between the builder and this validator, for trends only |
| `yucacl_pong_tx` | counter | ok, fail | Pong messages answering the builder's Pings: Ok written to the scheduler stream, Fail not taken by it (dropped) |
| `yucacl_pong_delay_nanos` | histogram |  | A Ping's arrival to its Pong written to the scheduler stream, in nanoseconds: local turnaround, not the network's |
| `yucacl_ping_acked` | counter | primary | HTTP/2 PINGs the builder acknowledged (one in flight per connection, sent every [2.5,5) s, for the RTT only) |
| `yucacl_rtt_sample_nanos` | gauge | primary | The last HTTP/2 PING round trip of the builder's connection, in nanoseconds (0 before the first) |
| `yucacl_rtt_smoothed_nanos` | gauge | primary | The smoothed HTTP/2 PING round trip of the builder's connection (RFC 9002), in nanoseconds |
| `yucacl_rtt_deviation_nanos` | gauge | primary | The smoothed deviation of the HTTP/2 PING round trip of the builder's connection (RFC 9002 rttvar), in nanoseconds |
| `yucacl_rtt_valid` | gauge | primary | 1 once a PING round trip of the builder's current connection was measured, else 0 (the `yucacl_rtt_*` gauges are then stale or 0) |
| `yucacl_tcp_min_rtt_nanos` | gauge | primary | The kernel's minimum round trip of the builder's TCP connection (TCP_INFO tcpi_min_rtt), in nanoseconds, read every housekeeping, 0 while disconnected |
| `yucacl_tcp_rtt_nanos` | gauge | primary | The kernel's smoothed round trip of the builder's TCP connection (TCP_INFO tcpi_rtt), in nanoseconds, 0 while disconnected |
| `yucacl_tcp_retransmit_count` | gauge | primary | Segments the kernel retransmitted on the builder's current TCP connection (TCP_INFO tcpi_total_retrans), 0 while disconnected |
| `yucacl_tcp_cwnd_count` | gauge | primary | The congestion window of the builder's TCP connection (TCP_INFO tcpi_snd_cwnd), in segments, 0 while disconnected |
| `yucacl_healthy` | gauge |  | 1 while the session is active (healthy, the builder not on standby): the leader builds with the builder; else 0 |
| `yucacl_healthy_transition` | counter | up, down | Times the session became active (Up), and the active session went away (Down) |
| `yucacl_stream_transition` | counter | up, down | Scheduler streams that went live (the builder accepted the proof, Up) and live ones that closed (Down) |
| `yucacl_config_poll` | counter | ok, fail | GetBuilderConfig calls answered, by outcome |
| `yucacl_config_age_nanos` | gauge | primary | Time since the builder's last config arrived, in nanoseconds (0 before the first) |
| `yucacl_msg_malformed` | counter |  | Messages from the builder that did not decode, dropped |
| `yucacl_leader_state` | counter | sent, replaced, not_leader, expired, no_stream, blocked, not_owned | Leader states from pack, by what became of them or of an attempt to send one to the active builder |
| `yucacl_leader_state_slot` | gauge |  | The slot of the leader state from pack the tile keeps (the latest, kept past its slot until a send finds it expired), 0 if none |
| `yucacl_leader_state_slot_end_nanos` | gauge |  | The slot end of the leader state from pack the tile keeps, wallclock nanoseconds, 0 if none |
| `yucacl_leader_state_delay_nanos` | histogram |  | Pack publishing a leader slot's first leader state to the tile writing it to the active builder's scheduler stream (its socket write follows in the same step), for the slots the builder owns |
| `yucacl_tpu_advert` | gauge |  | The TPU gossip advertises: 0 this validator's own, 1 the builder's, not yet taken by gossip, 2 the builder's, taken by gossip |
| `yucacl_tpu_grace_nanos` | gauge |  | Time gossip has kept the builder's TPU with no session active, in nanoseconds; 0 while one is active or the advert is this validator's own (at 5 s it goes back to its own) |
| `yucacl_tpu_grace_expired` | counter |  | Times gossip went back to this validator's own TPU, 5 s after the active session went away with none active since |
| `yucacl_shred_receivers` | gauge |  | The active builder's shred receivers the shred tiles send this validator's shreds to, 0 while no session is active |
| `yucacl_bundle_stream_opened` | counter | stream0, stream1, stream2, stream3 | ForwardBundles streams opened, by stream ([tiles.yucacl] bundle_streams per session) |
| `yucacl_bundle_stream_ended` | counter | stream0, stream1, stream2, stream3 | ForwardBundles streams the builder ended, or that failed, while its session went on; each opens again 1 s later |
| `yucacl_bundle_sent` | counter | stream0, stream1, stream2, stream3 | Block Engine bundles written to the active builder, by the ForwardBundles stream that carried them |
| `yucacl_bundle_stream_full` | counter | stream0, stream1, stream2, stream3 | Bundles a ForwardBundles stream of the active builder could not take because its own HTTP/2 send window was too small (the builder is not reading it); counted once per bundle and stream, the bundle tries the next stream |
| `yucacl_bundle_dropped` | counter | no_session, queue_full, malformed | Block Engine bundles from the bundle tile not forwarded, by reason |
| `yucacl_bundle_stream_active` | gauge | stream0, stream1, stream2, stream3 | 1 while the active session's ForwardBundles stream is open, else 0 (all 0 with no session active) |
| `yucacl_batch_rx` | counter | published, not_active, stale, malformed, empty, not_atomic, no_room, retired, not_owned | AtomicTxnBatch from the builder, by what became of it |
| `yucacl_batch_message_rx` | counter |  | MultipleAtomicTxnBatch messages from the builder, malformed ones included |
| `yucacl_txn_published` | counter |  | Transactions of the builder's batches handed to verify |
| `yucacl_atomic_batch_published` | counter |  | Batches with revert_on_error (atomic) handed to verify |
| `yucacl_txn_pending` | gauge |  | Transactions of the builder's batches queued for verify |
| `yucacl_slot_ingress` | counter | no_ingress, first_before_end, first_after_end, unknown_slot_end | Leader slots and slots batches came for, by when the first batch handed on for verify came, counted 1 s after the slot ended |
| `yucacl_slot_ingress_txn` | counter | before_end, after_end, unknown | Transactions of the batches queued for verify, by when they came against the end of the slot they are for |
| `yucacl_healthy_leader_slot` | counter | fresh_work, no_fresh_work | Leader slots the builder owned to their end, by whether a batch for the slot came by its end |
| `yucacl_slot_last_ingress_lead_nanos` | histogram |  | The last batch for a leader slot whose message arrived by the slot's end, to the slot's end, for the slots the builder owned to their end with such a batch |
| `yucacl_current_slot_ingress` | gauge | no_ingress, slot_end_unknown, before_end, after_end | One-hot: when the first batch for the current leader slot came, against its end |
| `yucacl_result_sent` | counter | committed, transaction_error, scheduling_error, deserialization, generic | Batch results sent to the builder, by kind |
| `yucacl_result_reordered` | counter |  | COMMITTED results held in their link until the tile read every answer the leader decided before them, each counted once |
| `yucacl_result_skipped` | counter |  | Answer numbers passed over because their answer never reached the tile |
| `yucacl_result_gap_detected` | counter | caught_up, timed_out | COMMITTED results released with an earlier answer missing, by how the gap was found |
| `yucacl_pack_result_lag_nanos` | histogram |  | Pack publishing a result to the tile reading it |
| `yucacl_execle_result_lag_nanos` | histogram |  | Execle publishing a result to the tile reading it |
| `yucacl_motor_result_lag_nanos` | histogram |  | Motor publishing a result to the tile reading it |
| `yucacl_result_backpressured` | counter |  | Result frags left in their link because their session's queue of results was full, each counted once |
| `yucacl_result_queue_peak_per_slot` | histogram |  | Most results the session's queue held during one leader slot |
| `yucacl_result_dropped` | counter | stale, queue_full, session_closed | Batch results dropped before they were sent, by reason |
| `yucacl_result_message` | counter | ok, fail | MultipleAtomicTxnBatchResult messages: Ok sent, Fail not sent because the stream could not take it whole now (kept, tried again) |
| `yucacl_result_queue_delay_nanos` | histogram |  | A result read from its link to its results message written to the scheduler stream: the wait for the rest of its burst, then for the stream |
| `yucacl_stepped` | counter | waker, poll, due | Steps of the builder's session, by what started it: a poll step drives the session only when its socket is ready |
| `yucacl_result_queued` | gauge | primary | Batch results waiting to be sent to the builder |
| `yucacl_block_owned` | gauge |  | 1 while the block is the active builder's (pack schedules only its batches, from the next leader slot it opens), else 0 |
| `yucacl_bundle_tile` | gauge |  | 1 with the bundle tile: the builder does not take the block before the Block Engine reports a block builder, and the builder's slots get a tip crank. 0 without: the builder takes the block at once and builds from its TPU only, with no tip crank and no Block Engine bundles |
| `yucacl_block_builder_reported` | gauge |  | 1 once the Block Engine reported a block builder, which the tip crank names, else 0: with the bundle tile, the builder does not take the block before (always 0 without it) |
| `yucacl_takeover` | counter |  | Times the builder took the block from pack (pack packs for it from the next leader slot it opens) |
| `yucacl_release` | counter |  | Times the block went back to pack: the active builder went away or turned standby |
| `yucacl_grpc_bytes_tx` | counter |  | Bytes written to the builder's connection (every HTTP/2 frame) |
| `yucacl_grpc_bytes_rx` | counter |  | Bytes read from the builder's connection (every HTTP/2 frame) |
| `yucacl_grpc_chunk_rx` | counter |  | Pieces of gRPC messages read from HTTP/2 DATA frames, from the builder (a DATA frame is one piece per message it carries part of) |
| `yucacl_grpc_request_sent` | counter |  | gRPC calls opened to the builder (unary calls and streams) |
| `yucacl_grpc_stream_active` | gauge |  | HTTP/2 streams open to the builder |
| `yucacl_rx_wake_delay_nanos` | histogram |  | The kernel receive timestamp of the newest data a read of the builder's socket took, to the start of the step that read it: the wakeup and the wait in the socket |
| `yucacl_batch_kernel_rx_delay_nanos` | histogram |  | The kernel receive timestamp of the read that completed a MultipleAtomicTxnBatch message, to the tile handling the message |
| `pack_yucacl_batch` | counter | received, accepted, scheduled, landed, unlanded, kept_past_slot_end | The Yuca builder's batches, by stage reached |
| `pack_yucacl_batch_dropped` | counter | outside_slot, insert_refused, duplicate, no_room, preprocess_failed, abandoned, evicted_by_pack, unscheduled, handback, already_processed, retired, does_not_fit | The Yuca builder's batches dropped, by reason |
| `pack_yucacl_pending_batches` | gauge |  | The Yuca builder's batches pending in pack |
| `pack_yucacl_result_dropped` | counter |  | Batch results pack dropped because its queue to the yucacl tile was full |
| `pack_yucacl_local_dropped` | counter | transaction | Transactions dropped because the Yuca builder builds the block |
| `pack_yucacl_block_engine_bundle` | counter | kept, scheduled_after_handback, deleted_at_takeover, evicted_for_batch | Block Engine bundles around the Yuca builder's ownership of the block, by what became of them |
| `pack_yucacl_crank_builder` | counter | block_engine, block_engine_stale, unavailable | Tip crank checks run for the Yuca builder's batches, by the block builder named |
| `pack_yucacl_takeover_deferred` | counter |  | Leader slots a takeover waited for: the yucacl tile gave the block to the builder while pack packed the slot, which stays pack's to its end |
| `pack_yucacl_batch_abandoned` | counter | new_batch, slot_end | The Yuca builder's batches given up while pack assembled them, by reason |
| `pack_yucacl_head_blocked` | counter | nothing_in_flight, grace_expired, fit_in_grace | The Yuca builder's batches that blocked the queue because they did not fit the block, by how that ended |
| `pack_yucacl_rx_to_first_outcome_nanos` | histogram |  | The arrival of a Yuca batch's message at the yucacl tile to its first outcome in pack (scheduled, or dropped for any reason), in nanoseconds |
| `pack_yucacl_batch_wait_duration_nanos` | counter | pipeline, queued, conflict, execle_busy, does_not_fit, not_ready | The time of `pack_yucacl_rx_to_first_outcome_nanos`, summed over the batches, by where it went; the parts add up to its sum |
| `pack_yucacl_head_conflict` | counter | next_runnable, next_blocked, no_next | Times the Yuca batch at the head started waiting on a conflict with work in flight, by whether the batch behind it could have run instead |
| `pack_yucacl_slot_first_insert` | counter | none, before_end, after_end | Leader slots, counted as pack closes them with the yucacl tile, by when pack first took a whole Yuca batch in the slot |
| `pack_yucacl_slot_first_schedule` | counter | none, before_end, after_end | Leader slots, counted as pack closes them with the yucacl tile, by when pack first scheduled a Yuca batch in the slot |
| `pack_yucacl_first_schedule_delay_nanos` | histogram |  | Pack opening a leader slot to scheduling its first Yuca batch, for the slots that schedule one, in nanoseconds |
| `pack_yucacl_window_first_schedule_delay_nanos` | histogram |  | As `pack_yucacl_first_schedule_delay_nanos`, only for the slots 2 to 4 of a leader window, which build on your previous slot of the window |
| `motor_yucacl_result_published` | counter |  | Yuca batches answered committed: their result published on poh_yucacl once their entry went to shred |
| `motor_yucacl_stale_answered` | counter |  | Yuca batches whose committed result reached motor with nothing of it in the block (its slot already over, or no entry), answered POH_TIMEOUT |
