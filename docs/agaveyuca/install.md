---
title: Install AgaveYuca
description: Download the AgaveYuca binary and verify it, or build it from source.
sidebar_label: Install
---

# Install AgaveYuca

Download the current release, `v4.5.0-jito+agaveyuca.1`, from its
[release page](https://github.com/yuca-gg/agaveyuca/releases/tag/v4.5.0-jito%2Bagaveyuca.1). Releases are tagged
`<jito-solana tag>+agaveyuca.<N>`: the jito-solana release the client is built on, then the client's release on it.

## Download and verify

Each release carries one binary, `agave-validator-linux-amd64`, built for x86-64-v2 with glibc 2.38 or newer, and a
checksums file.

```bash
BASE=https://github.com/yuca-gg/agaveyuca/releases/download/v4.5.0-jito%2Bagaveyuca.1
curl -fLO "$BASE/agave-validator-linux-amd64"
curl -fLO "$BASE/agaveyuca_4.5.0-jito%2Bagaveyuca.1_checksums.txt"
sha256sum -c --ignore-missing agaveyuca_*_checksums.txt
chmod +x agave-validator-linux-amd64
./agave-validator-linux-amd64 --version
```

`sha256sum` must print `OK`, and `--version` ends with `client:AgaveYuca)`. Install it, renamed to `agave-validator`,
at the path your start script runs, and keep the jito-solana binary you run now to go back to. The release has
`agave-validator` only: keep the other jito-solana tools you have.

## Build from source

You need what jito-solana needs to build: rustup and the packages the branch's `README.md` lists. `./cargo` runs cargo
with the Rust version the branch pins. This is the build a release makes: fat LTO, for x86-64-v2.

```bash
git clone --recurse-submodules --branch 'v4.5.0-jito+agaveyuca.1' \
    https://github.com/yuca-gg/agaveyuca
cd agaveyuca
CARGO_PROFILE_RELEASE_LTO=fat CARGO_PROFILE_RELEASE_CODEGEN_UNITS=1 \
    ./cargo build --release --locked --package agave-validator --bin agave-validator
target/release/agave-validator --version
```
