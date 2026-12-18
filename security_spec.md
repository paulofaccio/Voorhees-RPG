# Security Specification — Ficha de Status RPG (Live Party)

## 1. Data Invariants
1. A `Party` document (`/parties/{partyId}`) can only be created, updated, or deleted by its verified creator (`ownerId == request.auth.uid && request.auth.token.email_verified == true`).
2. `ownerId`, `partyId`, and `createdAt` are immutable after creation.
3. No PII (`email`, `phone`, `address`) is stored in `/parties`, `/items`, `/spells`, or `/viewers`.
4. Invited friends may `get` a party and `list` its `items` and `spells` only when they know the exact `partyId` invite code. They CANNOT `list` `/parties` globally, and they CANNOT mutate any party, item, or spell document.
5. Subcollection writes on `items` and `spells` require both the parent `/parties/{partyId}` to exist and its `ownerId` to match `request.auth.uid`.
6. Each signed-in viewer can only create or delete their own `/parties/{partyId}/viewers/{viewerUid}` record (`viewerUid == request.auth.uid`). Only the party owner can `list` all viewers or remove another viewer.
7. All timestamps (`createdAt`, `updatedAt`, `joinedAt`) must equal `request.time`.
8. Every string, number, and ID field has explicit type and size bounds; shadow/unknown fields are rejected via `hasAll`/`hasOnly` and `affectedKeys().hasOnly(...)`.

## 2. "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Party Create**: `ownerId: "victimUid"` (does not match `request.auth.uid`).
2. **Non-Owner Party Update**: Friend attempts to update `hpCurrent` on another user's `/parties/{partyId}`.
3. **Shadow Field Injection on Create**: Valid party payload + `{ isAdmin: true }`.
4. **Shadow Field Injection on Update**: Owner update + `{ extraField: "hack" }`.
5. **Immutable Field Hijack**: Owner attempts to change `ownerId` or `createdAt` during update.
6. **Fake Client Timestamp**: `updatedAt: new Date(2020, 0, 1)` instead of `serverTimestamp()`.
7. **ID Poisoning**: Creating `/parties/` with a 500-char or special-char `partyId` (`"bad id!@#"`).
8. **Global Party Scraping**: Unowned `list` query on `/parties` without `where('ownerId', '==', auth.uid)`.
9. **Viewer Escalation**: Friend tries to create/update `/parties/{partyId}/items/{itemId}`.
10. **Viewer Spoofing**: User A tries to register `/parties/{partyId}/viewers/userB`.
11. **Unverified Email Write**: User with `email_verified: false` attempts to create a party.
12. **Value Poisoning**: Owner sets `possessionLevel: 99`, `hpCurrent: -50`, or `notes` > 5000 chars.
