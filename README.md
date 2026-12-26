# Signal Atrium — Orbital Foundry
A one-minute risk-and-reward relay for competitive event booths. Build the charge; know when to bank.

## Run it
Open `Signal_Atrium_V3.html` directly in a current desktop browser. The standalone file is self-contained. Alternatively serve this folder: `python -m http.server 8000`, then open `http://localhost:8000/`. No API keys, external downloads, accounts, data collection, paid libraries, or online services are required.

## How to play
1. Optionally enter initials, select music or sound effects, and start a 60-second challenge.
2. Match the first signal in the queue. Click, tap, or press keys 1–9; arrows and Enter also navigate.
3. Correct matches add unbanked charge and raise the chain multiplier by 0.5 every three hits, up to 4×. Rapid accurate matches and completed waves award extra charge. A wrong match forfeits unbanked charge.
4. Bank charge with **B**, **Space**, or the large button, protecting it as permanent points. Banking resets the chain and briefly locks the deck for 650 ms. Time keeps running. Charge not banked at expiry is lost.
5. Four phases unlock every two waves: Calibrate (3 targets), Resonate (4), Refract (next two visible), Cascade (5 targets, pad rearrangements after each correct choice).
6. The result screen shows the score, accuracy, longest chain and waves cleared. Next Player resets the field, while the local scoreboard persists. Practice provides a visual hint and never ranks. Pause, mute controls, adjustable volume and reduced motion are available.

## Booth operation
Use the same browser profile on the same computer for both the game and a separate-monitor Spectator Display. The scoreboard and current round data remain local, with no claims of online or server-validated competition. A seeded challenge gives all players the same layout schedule. A 60-second round and quick reset keep queue flow manageable. Local storage can be cleared by the operator between event days; no personal information is required.

## Architecture
- `engine.js`: deterministic rules, charge, banking, timing, phase progression, ranking summary.
- `app.js`: DOM controls, accessible labels, game feedback, local storage, BroadcastChannel-based spectator updates.
- `space.js`: original Canvas scene with projected orbital deck, rings, starfield, nebula, planet and reactive lights.
- `audio.js`: original procedural Web Audio score and sound effects, separate mute controls and volume, compression and peak limiting. Starts following a user gesture.
- `style.css` and `index.html`: responsive interface and geometric, extruded tile presentation.
- `Signal_Atrium_V3.html`: single-file delivery assembled from the same sources.

The game uses only native web APIs. All geometry is procedural; no third-party illustrations, photographs, samples, music tracks, proprietary game assets, logos, dependencies or external fonts are bundled. AI coding assistance was used in development; the source is not described as fully manual. The name, theme and design are original project branding, not an official product of Cloud9 or JetBrains.

## Verification
Tested in Chromium desktop and iPhone-sized touch emulation, including actual match input, banking, penalty, phase progression, pause, expiry, session reset, scoreboard persistence, spectator synchronization, sound opt-out, volume and reduced motion. Physical iOS Safari and hardware audio audition remain unverified.

## Tooling status
This is a working pre-JetBrains development baseline. Genuine JetBrains tooling is not yet used or documented; the project does not claim hackathon eligibility until this changes. The organizer's access code is pending.

## License
MIT (see LICENSE), covering the software and associated original authored files to the extent of applicable rights.
