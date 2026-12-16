# ADAW’s Lives

It’s January 1, 2010. You have $1,000 and memories of the future. What do you buy first?

Run `python3 -m http.server 3000 --directory public` and visit http://localhost:3000. No sign-in or API keys. For Render, create a Blueprint from this repository using render.yaml. Alternatively choose Static Site, build command `echo Ready`, publish directory `public`.

Open Exchange, select an asset and enter dollars. Advance the desktop clock to earn $500 per month crossed. Check Bank for activity and News for dated stories. On June 10, 2027, the desktop shakes and powers down with sound before **Begin another life** appears. Use **Mute**, **Skip** or Escape during the sequence. Reduced motion replaces the shake and collapse with a fade. Reloading a finished life goes straight to the prompt. Choose **Review life** to look around first, then reopen the prompt from Calendar. You can leave a note for your next life before confirming. Saves and notes live only in this browser on this origin. Clearing site data removes them.

### After the blackout

The end-of-life report explains the fictional cause of death and how an AI can meet a target while failing the people it serves. Expand **What can I do in real life?** for a discussion prompt and optional external resources. These also appear in Notebook after your first rebirth. The game never asks for payment or personal details. Signing and donating happen on third-party sites, with no effect on gameplay.

### Meet people

Open **Social**, write a post and advance a day. You can attach a news item using **Share** in News or make a 30-day forecast from Social. Check your reactions and open **Mail** to reply privately. Your audience will grow or shrink with your track record.

Try sending Maya a message with **Suggest research** selected. Advance one day, pick a test for her lab, then advance another day to see the result. To grow your audience, share a news brief or get a forecast right and then ask a contact for an introduction.

The three characters and their experiments are fictional. Their replies use keywords, choices and local game state. No external accounts, AI service or real recipients are connected.

### Search the past

Open **News** or select **Search news** in Exchange. Search company names, people, tickers or source labels. Multiple words must all match. Put a phrase in double quotes to keep words together. Filter by topic and dates, follow the current day with **Dates → Today**, or sort oldest first. **+ Notebook** saves a clipping and citation across lives.

Try searching for iPad on January 1, 2010. Advance one month and look again.

The Desktop Journal covers January 1, 2009 through May 23, 2026. A short fictional sequence follows through June 10, 2027. These entries are labeled as fiction and have no external citations. Search runs locally on the bundled archive. The simulation hides entries dated after the game clock. Dates refer to the events portal or the editorial brief, not the earliest publication of each fact. The sources can include later edits, errors and sensitive news. External links open the live web.

Wikipedia contributors wrote the [Current events](https://en.wikipedia.org/wiki/Portal:Current_events) summaries. The adapted archive in public/news is distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The importer extracts text and source labels, adds context, normalizes categories and removes some later details. Each Wikipedia link goes to the daily entry with contributor history. Separately labeled editor’s briefs cite research papers, press announcements and news coverage. See [Contributing](CONTRIBUTING.md) to reproduce the archive.

### Data and limits

The game ends on June 10, 2027. A save from the previous March 2016 ending resumes on that date in 2016. [Plotly stockdata.csv](https://github.com/plotly/datasets/blob/master/stockdata.csv) provides historical series for AAPL, MSFT, SBUX and IBM. From March 2, 2016 through May 23, 2026, the game applies daily adjusted returns from [Yahoo Finance](https://finance.yahoo.com/) to the existing game units. Values are rounded to four decimals. This keeps holdings continuous across the change of source and stock splits. Bitcoin uses PriceUSD from [Coin Metrics Community Data](https://github.com/coinmetrics/data) beginning July 18, 2010. Attribution to Coin Metrics under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Review source rights before redistribution or commercial use.

After May 23, 2026, prices come from a repeatable fictional scenario that samples past daily returns. They do not predict real prices. The simulator carries the latest stock observation across closures. Fractional trades execute immediately with unlimited liquidity, no fees, taxes or market impact. Early Bitcoin profits can therefore be wildly unrealistic. All money and mail are fictional.

See [Design](DESIGN.md) and [Contributing](CONTRIBUTING.md).
