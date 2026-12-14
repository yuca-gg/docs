---
title: Releases
description: The current release of each Yuca client, what it is built on, and where to download it.
---

| Client | Release | Built on | Binaries |
| --- | --- | --- | --- |
| FireYuca | [`v26.11.4+fireyuca.1`](https://github.com/yuca-gg/fireyuca/releases/tag/v26.11.4%2Bfireyuca.1) | Firedancer `v26.11.4` | AMD Zen 5, AMD Zen 4, and any x86-64 CPU with AVX2 |
| AgaveYuca | [`v4.5.0-jito+agaveyuca.1`](https://github.com/yuca-gg/agaveyuca/releases/tag/v4.5.0-jito%2Bagaveyuca.1) | jito-solana `v4.5.0-jito` | x86-64 |

Both are the first release of their client, published on 2026-12-10, and need glibc 2.38 or newer (Ubuntu 24.04 or
newer).

To download and verify a binary, see the install page of your client: [FireYuca](../fireyuca/install.md) or
[AgaveYuca](../agaveyuca/install.md).

## How releases are named

A release is the upstream version it is built on, plus the client and a number: `v26.11.4+fireyuca.1` is the first
FireYuca release on Firedancer `v26.11.4`. The number goes up with each release on the same upstream version.

Each release is a tag in its client's repository, and its source is that tag: upstream's tag plus the Yuca commits.
FireYuca's changelog is in `src/disco/yucacl/` on its release branch; AgaveYuca's is in `YUCA.md`.
