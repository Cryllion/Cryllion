# Cryllion — The Daily Dive

A standalone, zero-build-step website: a pixel-art ocean dive trivia game. 7 prompts per dive, 10 seconds each, and rarer valid answers sink you deeper.

## Run locally

Unzip, then from the `cryllion-website` folder run:

```bash
npm start
```

This serves the site at http://localhost:3000 and opens it in your browser. No `npm install` is needed. You can also double-click `start.command` (Mac) or `start.bat` (Windows). Set `PORT=8080 npm start` for a different port.

Files:
- `index.html` — page structure
- `styles.css` — pixel-art CRT styling, shake animation for invalid words, responsive layout
- `prompts.js` — small local prompt set with tiered word lists and aliases, used only in offline/local mode. In server mode the prompts and grading come from the cryllion-fees server, which holds the larger daily bank.
- `app.js` — game logic, ocean renderer, wallets, fee claims. **Configuration is at the top.**
- `server.js`, `package.json`, `start.command`, `start.bat` — local server and start commands
- `fonts/VT323-Regular.ttf` — pixel font used by the interface

## Deploy

No build step. Upload the `cryllion-website` folder (the one containing `index.html`) to any static host:

- **Vercel**: `npx vercel` in this folder, or drag the folder into the Vercel dashboard. Framework preset: "Other".
- **Netlify**: drag the folder onto https://app.netlify.com/drop
- **Cloudflare Pages**: create a project → "Direct upload" → upload this folder. Build command: none. Output directory: `/`.

## Configure the Pump.fun token and treasury

Open `app.js`. At the very top is the `CONFIG` block:

```js
const CONFIG = {
  TOKEN_CA: "",          // paste the $CRYLLION contract address from Pump.fun
  TREASURY_ADDRESS: "",  // paste the treasury / creator-fee wallet address
  PUMPFUN_URL: "",       // optional link to the token page
  initialPoolSol: 0,     // pool starts at 0.00 SOL
  API_BASE_URL: "",      // Optional cryllion-fees server URL (empty = local mode)
  PAYOUT_MIN_SCORE: 1,   // Score must be at least 1 to share the daily pool
  PAYOUT_MAX_WINNERS: null, // Every eligible diver with a score shares the pool (Top 10%: 60%, Next 30%: 25%, Bottom 60%: 15%)
  ...
};
```

The CA and treasury address appear in the Fee Pool panel once set. Daily payout brackets can be edited in `PAYOUT_TIERS`, and setting `API_BASE_URL` connects Daily Dive and the fee pool to the `cryllion-fees` server. Daily payout eligibility requires holding $CRYLLION when playing and at payout time; any positive balance qualifies by default (`MIN_HOLDING_TOKENS` on the server can set a higher minimum, which is then shown in the Fee Pool, Leaderboard and end-of-dive panels).

## Game rules

- **Daily Dive**: 7 prompts, the same set for everyone on a given UTC day. It can be played once a day.
- **Rarity tiers**: MOONSHOT 100 pts (1,000m) · DEEP CUT 85 (850m) · RARE 60 (600m) · SCHOOLER 30 (300m) · TOO CLEVER 15 (150m) · PLANKTON 10 (100m).
- **Not on the word list**: submitting a word that isn't accepted does *not* end the prompt. The input shakes and turns red with "NOT ON THE WORD LIST — TRY ANOTHER", and the timer keeps running. Only when the timer hits 0 without a valid answer is the prompt a MISS (0 pts).
- After each prompt, the result screen shows the **Rarity Rankings** for that prompt: all 6 tiers with points, your tier highlighted, and example top-tier answers.
- **Anti-Google**: 10-second timer, paste/drop blocked, and switching tabs or leaving the window voids fee eligibility for that Daily Dive.
- **Fee claims**: a verified Daily Dive scoring 400+, 500+ or 600+ unlocks the matching tier. One claim per wallet per day.

## Payout countdown

The top-left pool amount has a compact countdown next to it (below it on narrow screens) showing the time until the next daily distribution. It counts down to midnight in the payout timezone: the server's day boundary (DAY_BOUNDARY_TZ, UTC by default) when connected to the cryllion-fees server, otherwise UTC midnight. Clicking the pool amount or the countdown opens the Fee Pool panel, which shows a larger countdown and the payout distribution (Top 10% share 60%, Next 30% share 25%, Bottom 60% share 15%).

## Buy $CRYLLION and Share on X

Once `CONTRACT_ADDRESS` is set in `app.js`, a BUY $CRYLLION button appears under the home screen links and opens https://pump.fun/coin/<CONTRACT_ADDRESS>. It stays hidden while the address is empty.

After a dive, the end screen has a SHARE ON X button. It opens X with a short prefilled post containing the score and depth, without any answers. It includes `SITE_URL` if set, otherwise the current page URL when served over http(s).

## Wallets

Phantom (`window.phantom.solana`), Solflare (`window.solflare`) and MetaMask (`window.ethereum`) are detected in the browser and connected through their normal extension prompt. Only the public address is requested — never a seed phrase or private key. If an extension isn't installed, the wallet dialog shows an install link and, if `ALLOW_DEMO_WALLET` is true, a demo-wallet option.

## Important: payouts

This is a static site with no server. Scores, claims and the pool balance are stored in the player's own browser (`localStorage`), and a claim is *recorded* for the connected wallet — no SOL is transferred automatically. Answers and tiers are also checked in the browser, so a determined player can inspect `prompts.js`. For real-money payouts, add a backend that serves prompts one at a time, verifies scores and anti-cheat server-side, keeps the claim ledger, and sends SOL from the treasury (manually or via a payout service).
