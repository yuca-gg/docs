---
title: FireYuca configuration
description: Every key of the FireYuca client, the checks at boot, and a complete example config for an operator coming from Agave.
sidebar_label: Configuration
---

# FireYuca configuration

## The `[tiles.yucacl]` keys

| Key | Default | Meaning |
| --- | --- | --- |
| `enabled` | `false` | Runs the tile, which connects to the builder at boot |
| `builders` | `[]` | The builder, as a list of one `host:port`, a hostname or an IPv4 address. It is resolved once, at boot |
| `bundle_streams` | `1` | ForwardBundles streams per session for the Block Engine's bundles, 1 to 4. The builder takes up to its own limit (4 by default) and refuses more |

```toml
[tiles.yucacl]
    enabled = true
    builders = [ "<builder>:18200" ]
    bundle_streams = 1
```

## Checks at boot

With `[tiles.yucacl] enabled = true`, the validator refuses to boot, and `firedancer mem` refuses the config, unless
these hold. `firedancer mem` does not resolve the builder's address: that row is checked only when the validator
boots.

| Requirement | Refusal |
| --- | --- |
| Block production on: `[layout] enable_block_production = true`, the default | `` `tiles.yucacl.enabled` needs `layout.enable_block_production` `` |
| The builder in `builders` | `` `tiles.yucacl.builders` names no builder `` |
| No `https://` in the builder's address | `` `tiles.yucacl.builders` `<url>`: the builder speaks plaintext gRPC, not https `` |
| An address that resolves to a usable IPv4 address (at boot only) | ``[tiles.yucacl] builders `<url>`: cannot resolve `<host>` ``, or `` ... is no builder address (0.0.0.0, multicast or broadcast) `` |
| `bundle_streams` from 1 to 4 | `` `tiles.yucacl.bundle_streams` must be in range [1,4] `` |

## With or without the Block Engine

The bundle tile (`[tiles.bundle] enabled = true`, the Jito Block Engine) is optional.

- **With it**, the builder does not take the block until your Block Engine connection reports a block builder, because
  the tip crank needs it. The Block Engine's bundles are forwarded to the active builder.
- **Without it**, the builder takes the block as soon as its session is up, and builds from its own TPU only, with no
  Block Engine bundles and no tip crank. The validator boots with this warning:

```
[tiles.yucacl] without [tiles.bundle]: no Block Engine bundles and no tip crank; the builder builds from its TPU only
```

## CPU affinity

If you set `[layout] affinity` by hand, the string needs one entry per tile, in the order `firedancer mem` lists the
tiles. The `yucacl` tile comes right after `bundle`. With too few entries, the validator refuses to boot
(`only provides for N cores`).

## Example config

A complete config for a mainnet validator, for an operator coming from Agave. Each key names the Agave flag it
replaces; a key left out keeps its default. Replace every `<...>`, then check it with
`./firedancer-linux-amd64 mem --config config.toml`. The full list of keys is in the
[Firedancer docs](https://docs.firedancer.io/guide/configuring.html).

```toml title="config.toml"
name = "fd1"

# The user Firedancer drops to after boot, and that owns its files. Use
# the user that runs Agave today, so the keys and the vote history keep
# their owner. Default: the user that ran the command.
user = "sol"

# Report diagnostics to the Firedancer team. Agave:
# SOLANA_METRICS_CONFIG. Default true.
telemetry = true

[paths]
    # Where Firedancer puts what the keys below do not place. Default
    # "/home/{user}/.firedancer/{name}".
    base = "/home/sol/firedancer"

    # Agave: --identity. Default "".
    identity_key = "/home/sol/identity.json"

    # Agave: --vote-account. A keypair file or a base58 pubkey. Default "".
    vote_account = "<vote account pubkey>"

    # Agave: --authorized-voter. List only a voter keypair separate
    # from the identity; never the identity itself, or `failover
    # promote` refuses (authorized_voter). Default [] (the identity
    # votes).
    authorized_voter_paths = []

    # Agave: --snapshots. Default "" ([paths] base/snapshots).
    snapshots = "/mnt/snapshots"

    # Agave: --accounts. A single file, rebuilt from a snapshot at every
    # boot: put it on fast NVMe, nothing to back up. Default ""
    # ([paths] base/accounts.db).
    accounts = "/mnt/accounts/accounts.db"

    # The directory that holds vote_history-<identity>.bin, written before
    # each vote and each block. Agave keeps it in --ledger: before the
    # first start, copy it here, owned by [user] (see setup.md). Default
    # "" ([paths] base).
    vote_history = "/home/sol/firedancer"

[log]
    # Agave: --log. Its directory must exist. Default "" (a file under
    # /tmp).
    path = "/home/sol/logs/firedancer.log"

[gossip]
    # Agave: --entrypoint. Default [].
    entrypoints = [
        "entrypoint.mainnet-beta.solana.com:8001",
        "entrypoint2.mainnet-beta.solana.com:8001",
        "entrypoint3.mainnet-beta.solana.com:8001",
        "entrypoint4.mainnet-beta.solana.com:8001",
        "entrypoint5.mainnet-beta.solana.com:8001",
    ]

    # Agave: --gossip-port. Default 8001.
    port = 8001

    # Agave: --gossip-host. Default "" ([net] interface's
    # address).
    host = ""

[consensus]
    # Agave: --expected-genesis-hash. Default "".
    expected_genesis_hash = "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d"

    # Agave: --expected-shred-version. Default 0 (taken from the
    # entrypoints).
    expected_shred_version = 0

[snapshots]
    [snapshots.sources]
        # HTTP snapshot servers, as http://host:port. This one is
        # upstream's mainnet.toml default; add servers you trust.
        # Default [].
        servers = [ "http://solana-mainnet-rpc.jumpisolated.com:8899" ]

        [snapshots.sources.gossip]
            # Agave: --known-validator. Set allow_any = false and list
            # them here to download snapshots only from those peers.
            # Default true and [].
            allow_any = true
            allow_list = []

[layout]
    # Run the tiles involved in block production. Default true. The
    # client needs it.
    enable_block_production = true

    # The CPU each tile runs on. "auto" places them; set it by hand only
    # after reading the Firedancer docs on affinity. Default "auto".
    affinity = "auto"

[net]
    # The network interface. Default "" (the one routing to 8.8.8.8).
    interface = "<interface>"

[tiles.quic]
    # Agave: --dynamic-port-range. Firedancer takes each port on its own;
    # these and the ports below are the defaults. Open them inbound.
    regular_transaction_listen_port = 9001
    quic_transaction_listen_port = 9007

[tiles.shred]
    shred_listen_port = 8003

    # Agave: --shred-receiver-address, as host:port. Default [].
    additional_shred_destinations_leader = []

[tiles.repair]
    repair_client_listen_port = 8701

[tiles.rserve]
    repair_serve_listen_port = 8702

[development.votor]
    # Alpenglow's votes, inbound UDP. Default 8004.
    quic_server_listen_port = 8004

[failover]
    # Listen for another Firedancer validator that holds this identity's
    # key and asks to take the identity over (`failover promote`), on
    # TCP listen_port of every address. Default true and 8010. Firewall
    # TCP 8010 to the other validator only, or set listen_address to a
    # private address.
    enabled = true
    listen_port = 8010

[tiles.rpc]
    # Agave: --rpc-bind-address and --rpc-port. Default "127.0.0.1" and
    # 8899.
    rpc_listen_address = "127.0.0.1"
    rpc_listen_port = 8899

[tiles.metric]
    # Prometheus metrics at http://<address>:<port>/metrics. Default
    # "127.0.0.1" and 7999.
    prometheus_listen_address = "127.0.0.1"
    prometheus_listen_port = 7999

[tiles.bundle]
    # The Jito Block Engine. Without it the builder builds from its own
    # TPU only, with no Block Engine bundles and no tips. Default false.
    enabled = true

    # Agave: --block-engine-url. Default "".
    url = "https://<region>.mainnet.block-engine.jito.wtf"

    # Agave: --tip-distribution-program-pubkey. Default "".
    tip_distribution_program_addr = "4R3gSG8BpU4t19KYj8CfnbtRpnT8gtk4dvTHxVRwc2r7"

    # Agave: --tip-payment-program-pubkey. Default "".
    tip_payment_program_addr = "T1pyyaTNZsKv2WcRAB8oVnk93mLJw2XzjtVYqCsaHqt"

    # Agave: --merkle-root-upload-authority. Default "".
    tip_distribution_authority = "<your tip distribution authority>"

    # Agave: --commission-bps. Default 0.
    commission_bps = 0

[tiles.yucacl]
    # Run the yucacl tile. AgaveYuca: on when --yuca-builders is set.
    # Default false.
    enabled = true

    # The builder: host:port, plaintext gRPC, resolved once at boot.
    # AgaveYuca: --yuca-builders. Default [].
    builders = [ "<builder>:18200" ]

    # ForwardBundles streams the session opens for the Block Engine
    # bundles forwarded to the active builder, 1 to 4. With one stream,
    # bundles can queue behind a full HTTP/2 send window; the builder
    # allows up to 4. AgaveYuca: --yuca-bundle-streams. Default 1.
    bundle_streams = 1
```
