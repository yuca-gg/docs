---
title: FireYuca overview
description: FireYuca is Firedancer with the Yuca client, so the Yuca builder can build the block in your leader slots.
sidebar_label: Overview
---

# FireYuca overview

FireYuca is Firedancer with the Yuca client, a tile called `yucacl`. In your leader slots the Yuca builder builds the
block, and your validator executes and shreds it. When the builder is not active, your validator goes back to its own
block production at once. [How a leader slot works](../general/how-it-works.md) has the details.

The current release, `v26.11.3+fireyuca.1`, is Firedancer `v26.11.3` with the client tile. Firedancer v26.11 is full
Firedancer and runs Alpenglow only: it has no Frankendancer build and no Tower. The release announces gossip client ID
17, `FireYuca`, with the client on or off.

The source is [yuca-gg/fireyuca](https://github.com/yuca-gg/fireyuca), branch `v26.11.3+fireyuca`: Firedancer's tag
`v26.11.3` plus one commit. The client's own reference and changelog are in `src/disco/yucacl/` on that branch.

## Requirements

Everything a Firedancer validator needs (see the
[Firedancer docs](https://docs.firedancer.io/guide/getting-started.html)), plus:

- **Block production on**: `[layout] enable_block_production = true`, the default.
- **CPU**: x86-64 with AVX2 (Intel Haswell, AMD Zen 1 or newer). AMD Zen 4 and Zen 5 have their own binaries, see
  [Install](./install.md).
- **glibc 2.38 or newer** (Ubuntu 24.04 or newer). Check with `ldd --version`.
- **One more tile**: one CPU core and 32 more 2 MiB huge pages (64 MiB). Gigantic pages do not change. Run
  `firedancer mem` for your own config.
- **Access and network**: any validator can connect. The client must connect from your validator's gossip address,
  and needs two outbound paths. Both are in [Who can connect](../general/joining.md). The client listens on nothing.

The Jito Block Engine (`[tiles.bundle]`) is optional. Without it the builder builds from its own TPU only, with no
Block Engine bundles and no tips.

## Pages

- Get started: [Install](./install.md) to download and verify the binary, [Set up](./setup.md) for the first boot step
  by step, then [Check it works](./check.md).
- Run it: [Hot spare](./hot-spare.md), [Operations](./operations.md) and [Troubleshooting](./troubleshooting.md).
- Reference: [Configuration](./configuration.md), with every key, the checks at boot and a complete example config, and
  [Metrics](./metrics.md).
