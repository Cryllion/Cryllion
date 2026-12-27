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
- `prompts.js` — 14 curated prompts with tiered word lists and aliases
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
  PAYOUT_MIN_SCORE: 351, // Minimum Daily Dive score to qualify (Deep Cut+)
  PAYOUT_MAX_WINNERS: 30, // Top 30 paid automatically at end of day (1-10: 60%, 11-20: 25%, 21-30: 15%)
  ...
};
```

The CA and treasury address appear in the Fee Pool panel once set. Daily top-30 payout tiers can be edited in `PAYOUT_TIERS`, and setting `API_BASE_URL` connects Daily Dive and the fee pool to the `cryllion-fees` server. Daily payout eligibility requires holding $CRYLLION when playing and at payout time; any positive balance qualifies by default (`MIN_HOLDING_TOKENS` on the server can set a higher minimum, which is then shown in the Fee Pool, Leaderboard and end-of-dive panels).

## Game rules

- **Daily Dive**: 7 prompts, the same set for everyone on a given UTC day. **Practice ∞**: 7 random prompts, unranked.
- **Rarity tiers**: ONE IN A CRYLLION 100 pts (1,000m) · DEEP CUT 85 (850m) · RARE 60 (600m) · SCHOOLER 30 (300m) · TOO CLEVER 15 (150m) · PLANKTON 10 (100m).
- **Not on the word list**: submitting a word that isn't accepted does *not* end the prompt. The input shakes and turns red with "NOT ON THE WORD LIST — TRY ANOTHER", and the timer keeps running. Only when the timer hits 0 without a valid answer is the prompt a MISS (0 pts).
- After each prompt, the result screen shows the **Rarity Rankings** for that prompt: all 6 tiers with points, your tier highlighted, and example top-tier answers.
- **Anti-Google**: 10-second timer, paste/drop blocked, and switching tabs or leaving the window voids fee eligibility for that Daily Dive.
- **Fee claims**: a verified Daily Dive scoring 400+, 500+ or 600+ unlocks the matching tier. One claim per wallet per day.

## Wallets

Phantom (`window.phantom.solana`), Solflare (`window.solflare`) and MetaMask (`window.ethereum`) are detected in the browser and connected through their normal extension prompt. Only the public address is requested — never a seed phrase or private key. If an extension isn't installed, the wallet dialog shows an install link and, if `ALLOW_DEMO_WALLET` is true, a demo-wallet option.

## Important: payouts

This is a static site with no server. Scores, claims and the pool balance are stored in the player's own browser (`localStorage`), and a claim is *recorded* for the connected wallet — no SOL is transferred automatically. Answers and tiers are also checked in the browser, so a determined player can inspect `prompts.js`. For real-money payouts, add a backend that serves prompts one at a time, verifies scores and anti-cheat server-side, keeps the claim ledger, and sends SOL from the treasury (manually or via a payout service).
