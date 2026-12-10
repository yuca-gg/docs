---
title: Install FireYuca
description: Download the FireYuca binary for your CPU and verify it, or build it from source.
sidebar_label: Install
---

# Install FireYuca

Download the current release, `v26.11.3+fireyuca.1`, from its
[release page](https://github.com/yuca-gg/fireyuca/releases/tag/v26.11.3%2Bfireyuca.1). Releases are tagged
`v<Firedancer>+fireyuca.<N>`: the Firedancer release the client is built on, then the client's release on it.

## Pick the binary for your CPU

| Asset | Pick it on | Runs on |
| --- | --- | --- |
| `firedancer-linux-amd64-zen5` | AMD Zen 5 | Zen 5 only. Elsewhere it can die with `SIGILL` |
| `firedancer-linux-amd64-zen4` | AMD Zen 4 | Zen 4 and Zen 5. Elsewhere it can die with `SIGILL` |
| `firedancer-linux-amd64` | Any other CPU | Any x86-64 CPU with AVX2 |

On an AMD CPU, `/proc/cpuinfo` tells the generation: `cpu family` 26 is Zen 5, and 25 with the `avx512f` flag is Zen 4.
Family 25 without it is Zen 3, which takes `firedancer-linux-amd64`.

```bash
grep -m2 -E '^(vendor_id|cpu family)' /proc/cpuinfo
grep -m1 -ow avx512f /proc/cpuinfo
```

## Download and verify

```bash
BASE=https://github.com/yuca-gg/fireyuca/releases/download/v26.11.3%2Bfireyuca.1
curl -fLO "$BASE/firedancer-linux-amd64"
curl -fLO "$BASE/fireyuca_26.11.3%2Bfireyuca.1_checksums.txt"
sha256sum -c --ignore-missing fireyuca_*_checksums.txt
chmod +x firedancer-linux-amd64
./firedancer-linux-amd64 version
```

`sha256sum` must print `OK` for the binary you downloaded, and `version` prints `26.11.3` and the commit the binary was
built from. These docs call the binary `firedancer-linux-amd64`; on Zen 4 and Zen 5, use the file you downloaded.

Keep the binary you run today next to the new one, to go back to.

## Build from source

Check out the release tag and follow the Firedancer build guide. A plain `make -j` builds for the build host's own CPU
(`MACHINE=native`); the release binaries are built with clang 21 as `MACHINE=linux_clang_x86_64` (or
`linux_clang_zen4`, `linux_clang_zen5`) `make -j firedancer`.
