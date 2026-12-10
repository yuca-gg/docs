---
title: AgaveYuca overview
description: AgaveYuca is jito-solana with the Yuca client, so the Yuca builder can build the block in your leader slots.
sidebar_label: Overview
---

# AgaveYuca overview

AgaveYuca is jito-solana with the Yuca client. In your leader slots the Yuca builder builds the block, and your
validator executes and shreds it. When the builder is not active, your validator goes back to its own block production
at once.
[How a leader slot works](../general/how-it-works.md) has the details.

The current release, `v4.5.0-jito+agaveyuca.1`, is jito-solana `v4.5.0-jito` with the client. The client takes the
place of Jito's BAM connection, so the two do not run together. The build announces gossip client ID 18, `AgaveYuca`,
with the client on or off.

The source is [yuca-gg/agaveyuca](https://github.com/yuca-gg/agaveyuca), branch `v4.5.0-jito+agaveyuca`: jito-solana's
tag plus one commit. The client's own reference and changelog are in `YUCA.md` on that branch.

## Requirements

Everything a jito-solana validator needs (see the
[Agave docs](https://docs.anza.xyz/operations/guides/validator-start)), plus:

- **A Block Engine**: `--block-engine-url` and the tip flags, as on any jito-solana validator. The tip crank needs the
  block builder your Block Engine reports: until it reports one, the builder does not take the block and your
  validator builds its own.
- **No BAM**: the validator refuses to start with `--bam-url` or `--enable-scheduler-bindings`.
- **CPU**: the binary is built for x86-64-v2; the host must still meet Agave's hardware requirements (AVX2 and SHA
  extensions).
- **glibc 2.38 or newer** for the release binary (Ubuntu 24.04 or newer). Check with `ldd --version`.
- **Access and network**: any validator can connect. The client must connect from your validator's gossip address,
  and needs two outbound paths. Both are in [Who can connect](../general/joining.md). Nothing new inbound.

## Pages

- Get started: [Install](./install.md) to download the binary or build it, [Set up](./setup.md) for the first boot step
  by step, then [Check it works](./check.md).
- Run it: [Hot spare](./hot-spare.md), [Operations](./operations.md) and [Troubleshooting](./troubleshooting.md).
- Reference: [Flags](./flags.md) and [Metrics](./metrics.md).
