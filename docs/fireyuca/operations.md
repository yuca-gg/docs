---
title: FireYuca operations
description: Turn the FireYuca client off at runtime, upgrade to a new release, and roll back.
sidebar_label: Operations
---

# FireYuca operations

## Turn it off

At runtime, with no restart:

```bash
# close the session, take the block back and advertise your own TPU at once
sudo ./firedancer-linux-amd64 set-yucacl --config /path/to/config.toml --disable

# connect again
sudo ./firedancer-linux-amd64 set-yucacl --config /path/to/config.toml --enable
```

The change lasts until the next restart, which reads the config again.
A client turned off this way stays off through an identity switch. To
turn the client off for good, set `[tiles.yucacl] enabled = false` and
restart outside your leader slots.

## Upgrade

An upgrade is a restart on the new binary, outside your leader slots.
The release's changelog (`src/disco/yucacl/CHANGELOG.md` on the release
branch) says what changed, and whether the builder must change with
it.

Before you start the new binary, run `configure init all` again if the
release or your config changed the tiles or the pages (`mem` prints
them). The systemd unit in [Set up](./setup.md#5-start-the-validator)
already does this at each start. If you set `[layout] affinity` by hand,
check the string against `mem` too.

```bash
sudo systemctl stop firedancer
# install the new binary
./firedancer-linux-amd64 mem --config /path/to/config.toml
sudo systemctl start firedancer
sudo ./firedancer-linux-amd64 get-yucacl --config /path/to/config.toml
```

While the validator is down, a hot spare can hold the identity.

:::danger[Restart without the identity]
Before you start this machine again, make sure it will not boot under
the identity the spare now runs, or the duplicate instance check stops
the spare ([Hot spare](./hot-spare.md#between-two-firedancer-validators)).
:::

## Roll back

Stop the validator, install the previous release's binary and start it on the config that release ran with. To leave
Yuca altogether, go back to the Firedancer binary you ran before, with `[tiles.yucacl]` removed from the config.
Rolling back across Firedancer releases is untested: an older release may not read the state a newer one left on
disk.
