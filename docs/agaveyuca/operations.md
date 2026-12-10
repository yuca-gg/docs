---
title: AgaveYuca operations
description: Turn the AgaveYuca client off at runtime, upgrade to a new release, and roll back.
sidebar_label: Operations
---

# AgaveYuca operations

## Turn it off

At runtime, with no restart:

```bash
# close the session, take the block back and advertise your own TPU at once
agave-validator --ledger /path/to/ledger set-yuca-config --disable

# connect again
agave-validator --ledger /path/to/ledger set-yuca-config --enable
```

The change lasts until the next restart, which reads `--yuca-builders`
again. To turn the client off for good, remove `--yuca-builders` and
`--yuca-bundle-streams` from the start script and restart outside your
leader slots.

## Upgrade

An upgrade is a restart on the new binary and the same flags, outside
your leader slots. The changelog in the release branch's `YUCA.md` says
what changed, and whether the builder must change with it. Restart with
`agave-validator --ledger /path/to/ledger exit`, as in
[Set up](./setup.md#5-restart-the-validator).

To keep voting and leading while the validator is down, move the
identity to a hot spare first ([Hot spare](./hot-spare.md)).

## Roll back

Restart on the previous release's binary with the flags that release ran with. To leave Yuca altogether, go back to
the jito-solana binary you ran before, without `--yuca-builders` and `--yuca-bundle-streams`.
