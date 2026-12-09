# Supabase account setup

The game uses Supabase Auth for credentials and a private `profiles` table for
player display names. The Supabase publishable key is intended for browser use;
never put a secret or service-role key in this project.

## Connect a Supabase project

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
   It creates the profile table, an account-creation trigger, and row-level
   security policies that only allow a signed-in player to read or update their
   own profile.
3. In the project API settings, copy the project URL and **publishable** key
   (sometimes labelled `anon` on older projects) into `supabase-config.js`:

   ```js
   window.NEON_ARENA_SUPABASE = {
     url: "https://YOUR_PROJECT_ID.supabase.co",
     publishableKey: "YOUR_SUPABASE_PUBLISHABLE_KEY"
   };
   ```

4. In Supabase Authentication settings, configure the site URL and allowed
   redirect URLs for the address where this game will run. For local testing,
   add `http://localhost:8000`.
5. To test immediately, either disable email confirmation for the development
   project or confirm the sign-up email before signing in. Keep email
   confirmation enabled for a public deployment.

## Stage 3: Carmichaels setup

Rerun [`supabase/schema.sql`](./supabase/schema.sql) after Stage 2 setup. It
adds a 1000-Carmichaels starting balance to player profiles, a private
transaction ledger, and an atomic database RPC for future approved balance
deductions.

New profiles receive 1000 Carmichaels. Existing profile rows receive the
same starting balance when the migration adds the new column. Transaction rows
are readable only by their own player. Direct profile balance updates and
anonymous/public RPC calls are blocked.

## Stage 4: Match wagering setup

Rerun [`supabase/schema.sql`](./supabase/schema.sql) for the Stage 4 migration.
It creates private match records and secure `start_wagered_match` and
`settle_wagered_match` RPC functions.

Starting a wager deducts the wager once. A win returns 2x the wager, a tie
refunds the wager, and a loss keeps no payout. Match mode and result settlement
require an authenticated player, and repeated settlement of the same match ID
is rejected.

## Stage 5: Marketplace setup

Rerun [`supabase/schema.sql`](./supabase/schema.sql) for the Stage 5 migration.
It creates the public cosmetics catalog, private player inventories, equipped
theme/banner columns, and secure purchase/equip/unequip RPC functions.

The catalog includes a broad mix of 26 themes and player banners, with distinct
descriptions, prices, and rarity tiers. Purchases deduct Carmichaels only once,
inventory ownership is player-specific, and equip actions reject items that
are not owned.

## Stage 6: Rotating shop setup

Rerun [`supabase/schema.sql`](./supabase/schema.sql) for the Stage 6 migration.
It adds a shared daily rotating featured-shop RPC. The rotation is deterministic
from the current UTC day, so all users see the same 4 featured cosmetics until
the next midnight UTC.

## Storage and timed boosts

Rerun [`supabase/schema.sql`](./supabase/schema.sql) to add the Storage page and
the timed Luck/Money boost catalog. Boost purchases are stored separately from
cosmetics. Activate a boost from Storage to start its timer; one Luck and one
Money boost may be active at a time.

Luck boosts increase the player's round-win chance from 1/3 to the percentage
shown on the item, in solo matches against the computer only. Money boosts use
the item's configured multiplier for wagered solo wins; in public matches,
they add the configured extra stake multiplier to the winner's payout. Boosts
include quick-session, overtime, and marathon options, with distinct prices,
rarities, and durations from 15 minutes to 24 hours.

The catalog also includes a limited-time Victory Warranty banner. It appears
for 30 days from the first schema run that adds it; rerunning the schema does
not extend its availability. The item is explicitly cosmetic-only and cannot
predict or change match outcomes. Expired limited items are removed from the
shop and cannot be purchased.

## Carmichaels recovery flip

Rerun [`supabase/schema.sql`](./supabase/schema.sql) to add the recovery coin
flip. Signed-in players can open it from the corner of the game; it becomes
available when their balance is exactly 0. Guess heads or tails for a
server-generated 50/50 flip. A correct guess credits 50 Carmichaels, and the
next flip is locked until the balance returns to 0. An incorrect guess starts
a server-enforced 15-second cooldown.

## Public player matches

Rerun [`supabase/schema.sql`](./supabase/schema.sql) to enable public Best of 5
matchmaking. Players may join with an account or as a guest. Each player
chooses their own stake (at least 11 Carmichaels); the live lobby lists each
player's stake, and anyone can challenge them with a different amount.
Challenges and random matchmaking can pair players with different stakes, and
deduct each player's own stake only after a match is found. Moves are hidden
until both players confirm. The winner receives both stakes, with any active
Money boost adding another copy of the winner's stake. Public match state and
guest wallets are managed through restricted database functions. If an active
match has no move activity for 5 minutes, it is cancelled and both stakes are
refunded. The timeout is processed on the next match-status check or public
matchmaking request; no scheduled database job is required. Searches with no
status check for 5 minutes also expire so abandoned players stop appearing in
the live lobby.

## Stage 7: Player profile setup

Rerun [`supabase/schema.sql`](./supabase/schema.sql) to create the private
`player_match_stats` view. The account dialog calculates and displays match
counts, wins, losses, ties, match history, owned cosmetics, and equipped
cosmetics from the existing profile, matches, and inventory tables.

## Daily reward track

Rerun [`supabase/schema.sql`](./supabase/schema.sql) to add the authenticated
30-day reward track. It mixes Carmichaels with four daily-only cosmetics, and
Day 30 awards the exclusive Epic Jackpot Nova payout boost. Players can claim
one reward every 24 hours; missing a day pauses progress without resetting it.
After Day 30, the next 24-hour wait starts a new cycle. Claim timing, inventory
grants, and wallet credit are enforced atomically by the database.

## Daily quests

Rerun [`supabase/schema.sql`](./supabase/schema.sql) to add the Quest Board.
Signed-in players can complete small tasks for Carmichaels, including finishing
a solo series, playing and winning public matches, and activating a boost.
Progress is calculated from server-side match and boost records; unclaimed
quests reset at midnight UTC. Rewards are claimed individually and credited
atomically to the player's wallet.

## Run and verify locally

Serve the project over HTTP (ES modules do not work when opening the HTML file
directly with `file://`):

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`, create an account, and confirm the email if
required. Verify that the account signs in, the display name appears in the
game, the profile name can be changed, signing out returns to guest mode, and
signing back in or refreshing restores the saved profile.

## Open the published game

This repository is already published with GitHub Pages from the `main` branch.
The Supabase project URL is an API endpoint, not the game's website address.
Open the game here:

`https://528mabuella-wq.github.io/RPS_Starter/`

In Supabase Authentication settings, set the site URL and allowed redirect
URLs to that game address. Keep the Supabase project URL and publishable key in
`supabase-config.js`. Changes pushed to `main` update the published site.
