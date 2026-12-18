# Firestore Security Specification — Sword X Staff Multiplayer

## 1. Data Invariants & Relationship Mapping
- **No PII stored in Firestore.** Email, phone, and address are never persisted.
- **`/playerProfiles/{userId}`**
  - Owned strictly by `request.auth.uid == userId`.
  - Contains public-safe hero stats synced for co-op raids (`displayName`, `heroClass`, `ascendedClass`, `level`, `combatPower`, `raidClears`, `totalDamageDealt`, `totalHealingDone`, `createdAt`, `updatedAt`).
  - `uid` and `createdAt` are immutable after creation; `createdAt`/`updatedAt` must equal `request.time`.
  - Cumulative counters (`raidClears`, `totalDamageDealt`, `totalHealingDone`) are monotonically non-decreasing.
  - `list` is explicitly disabled (`allow list: if false;`).
- **`/raidClears/{clearId}`**
  - Immutable shared leaderboard entry submitted by a verified player (`ownerId == request.auth.uid`) after completing a co-op raid.
  - `isPublic` must always be `true`; `allow list` explicitly enforces `resource.data.isPublic == true`.
  - `roles` is strictly bounded to `1..4` items and allowlisted via `.hasOnly(...)`.
  - `update` is explicitly disabled (terminal immutable record). Only `ownerId` may delete their own entry.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated profile read/write** (`request.auth == null`) -> `PERMISSION_DENIED`.
2. **Unverified email write** (`email_verified: false`) -> `PERMISSION_DENIED`.
3. **Cross-user profile read/update** (User A targets `/playerProfiles/userB`) -> `PERMISSION_DENIED`.
4. **Owner UID spoofing on create** (`uid: "victim"` or `ownerId: "victim"`) -> `PERMISSION_DENIED`.
5. **Shadow field injection** (adding `isAdmin: true` or `isVerified: true` on profile or clear) -> `PERMISSION_DENIED`.
6. **Oversized/poisoned document ID** (`clearId` with `../` or >128 chars) -> `PERMISSION_DENIED`.
7. **Immutable field tampering** (changing `createdAt` or `uid` on profile update) -> `PERMISSION_DENIED`.
8. **Client-forged timestamp** (`createdAt` / `updatedAt` != `request.time`) -> `PERMISSION_DENIED`.
9. **Terminal leaderboard mutation** (`update` on `/raidClears/{clearId}` to lower `clearTimeSec`) -> `PERMISSION_DENIED`.
10. **Unbounded/invalid `roles` array** (`roles` of length 0, length 5, or containing `'admin'`) -> `PERMISSION_DENIED`.
11. **Value poisoning / out-of-range stats** (`level: 999`, `clearTimeSec: 0`, `displayName` > 24 chars, `partySummary` > 140 chars) -> `PERMISSION_DENIED`.
12. **Unscoped `list` query** (listing `/playerProfiles` or listing `/raidClears` without `isPublic == true`) -> `PERMISSION_DENIED`.

## 3. Red Team Audit Summary
- **Shadow Update Test:** Both `isValidPlayerProfile` and `isValidRaidClear` enforce `keys().hasOnly(...)`, and `playerProfiles` updates enforce `affectedKeys().hasOnly(...)`. PASS.
- **Email Spoofing Test:** `isVerified()` explicitly checks `request.auth.token.email_verified == true`. PASS.
- **PII Blanket Test:** Zero PII fields exist; `playerProfiles` `get` is restricted to `isOwner(userId)` and `list` is `false`. PASS.
- **Query Trust Test:** `raidClears` `allow list` explicitly evaluates `resource.data.isPublic == true`. PASS.
- **Terminal State Locking:** `raidClears` disallows all updates (`allow update: if false;`). PASS.
