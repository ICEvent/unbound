# ICEvent ecosystem integration — v0.7

## Status

Implemented: offline world export/import; Internet Identity client; owner-scoped
ICStorage General V1 connector; identity/provider/type/instance validation;
explicit world upload and authenticated restore. **Not a mainnet rollout**.
The default config has no production endpoint or shared derivation origin:
an operator or BYOS user must independently verify the IDs, and the provider
must admit the principal. No production canister was changed by this project.

## Architecture

```
World simulation (local, existing save key)
  -> versioned snapshot + SHA-256
  -> local backup file, or authenticated ICStorage client
  -> registered General V1 instance: Terra Unbound Worlds
  -> scoped private object -> original binding / asset ID
```

The local world remains usable without identity, networking or storage quota.
The game pauses during the save dialog; restoring explicitly replaces the
local world, after validating both the digest and the structure. No automatic
upload, on-chain economy, shared multiplayer world, tokens, or Open Memory
writes. In-game NPCs are simulated rule agents, not external identities.

## Identity and deployment configuration

Internet Identity is a shared login mechanism, **not automatically a shared
principal**. By default each origin derives its own principal. To unify the
ICEvent identity across applications, verify the actual ICEvent derivation
origin and have that origin's administrator explicitly authorize this site's
origin in its Internet Identity alternative origins configuration. Do not
assume a frontend URL is the derivation origin. A dedicated ICEvent frontend
is not required for the storage data plane.

Edit `dist/icevent-config.js` with independently verified `canisterId`,
`providerOwner`, and optionally `derivationOrigin`. Leave fields blank
until verified. The user can choose a trusted BYOS endpoint manually by
supplying both expected principals. Never learn the expected owner from the
same untrusted discovery call used to verify it. Host is mainnet
`https://icp-api.io`; production root key is not replaced.

Validate that the provider advertises Storage Protocol 1.0, both asset
capabilities, General V1 is dataPlaneReady, and the current principal has
upload authorization. The user explicitly creates or selects an owner-owned
General V1 instance named Terra Unbound Worlds. A scoped instance is a logical
namespace, not a separate encrypted canister. No Memory policy bypass.
Every authenticated operation uses the original binding. Shared origin and
provider deployment must be independently checked before advertising SSO.

## Save semantics

Snapshot envelope `terra-unbound.world` version 1 contains the exact JSON world
payload and SHA-256 digest. MIME for cloud objects:
`application/vnd.terra-unbound.world+json`. Maximum 10 MiB, sequential
512,000-byte chunks. The vendored SDK verifies checksums, finalized session
metadata and binding; checksum is integrity detection, not a signature or
client-side encryption. Do not store sensitive personal data in world content.

Deterministic idempotency key derives from snapshot checksum. An unconfirmed
upload is persisted locally per original provider/caller/instance binding
before network writes; retry uses identical bytes/key. Never clear uncertain
receipts automatically, do not upload a different payload under an old key.
The directory lists only completed matching objects owned by the connected
principal, using scoped ACL reads, up to 20 pages of 100. The selected object
is downloaded against the exact instance binding. Cross-device restore requires
the same principal, provider and instance. No silent deletion, overwriting
of remote objects, or client-driven quota increases. If reconnecting after
an uncertain receipt, select the original binding and retry.

## Build

```sh
npm ci
npm run build
npm test
```

Static deployment uses `dist/`; cloud bundle is generated from `src/cloud.js`.
Upstream ICStorage SDK and generated declaration are vendored unchanged from
[8824baf](https://github.com/ICEvent/icestorage/tree/8824baf8e0c7e7b91f914281871f260a275baa9e);
upstream MIT license is in `src/vendor/icestorage/LICENSE`. The pinned
@dfinity 2.4.1 packages match this source SDK; npm marks them deprecated in favor
of @icp-sdk. Plan a tested migration, not a silent dependency upgrade.

## Mainnet release gates

- Verify app manifest, derivation origin/allowlist, backend endpoint, independently
  trusted provider owner, deployed Candid and capabilities.
- Admit a disposable test principal/quota through the provider's existing
  process, and verify login and private save/list/download on two browsers.
- Verify unauthorized principal access rejection, quota exhaustion, retry after
  lost acknowledgment, reload after an interrupted upload, and reset/restore.
- Confirm the same principal in ICEvent and the game before announcing unified
  identity. No live cloud round trip is claimed by unit or simulation testing.
