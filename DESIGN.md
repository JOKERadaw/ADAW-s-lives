# Design and vision

Players return as the same person. Money resets. Notes survive. The goal is to learn something worth carrying into real life. A useful playtest question is “Which decision would you change, and what evidence changed your mind?”

The longer story explores AI alignment through decisions about research, incentives and institutions. Preserve the surprise in the opening. Label alternate history and possible futures clearly when they appear. Allow competing assumptions and avoid presenting any strategy as proof of safety.

## Architecture

The browser loads a date-keyed JSON table once. Each row holds Apple, Microsoft, Starbucks, IBM and Bitcoin in that order. Zero means unavailable. game.js owns the calendar, trades, local storage and six app views. sky.js paints the seeded landscape. news.js loads yearly archives on demand through the current year, then enforces the exact day cutoff before filtering, sorting and pagination. Future entries in static files are visible to anyone inspecting the data. The game sends no searches or notes to a server.

## Roadmap

1. Extend verified price coverage, add liquidity limits and test the economy with players.
2. Extend the news archive with additional sources and historical page snapshots. Add simulated correspondence. Review new sources for accuracy and reuse rights.
3. Model interventions and branch away from history. Keep generated dialogue separate from economic rules.
4. Test contrasting alignment scenarios with contributors. Ask players to reflect on their assumptions after each life.
