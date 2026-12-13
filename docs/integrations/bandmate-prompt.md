# Bandmate instructions

Retired on Dec 13, 2026. The bandmate now works from three governing documents (Charter, Musical Profile, Operating Manual, version 1.1). They're kept privately on the owner's PC because the profile is personal. They aren't in this public repository.

The rules that matter for this code:
- The bandmate reads only `bandmate/snapshot` with `db_get`, never the raw collections, and never writes to the Practice Stand database.
- It treats `player.tempoBpm` as the player's setting, not a playing speed, and every duration as logged, not timed.
- See [practice-data-contract.md](practice-data-contract.md) for field meanings.
