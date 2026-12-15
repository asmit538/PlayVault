# PlayVault Testing Notes

Last verification: 15 December 2026

## Repeatable checks

Run these from the project root:

```bash
npm test
npm run build
```

`npm test` uses Node's built-in test runner; it does not need extra packages. The tests cover:

- Profile defaults, malformed localStorage recovery, persistence, account email migration, collision handling, and form validation.
- Team creation validation, duplicate detection, match scheduling, automatic venue booking, and schedule conflict checks.
- Weather condition/suitability mapping, five-day forecast URL fields, city lookup, unknown-city handling, and API error propagation.
- Sports-news category configuration, Indian-publisher priority, and a network outage across all configured feeds. The test confirms the service reports an error rather than returning invented headlines.

## Browser smoke checks completed

- Loaded the dashboard, teams, players, matches, venues, leaderboard, rulebook, equipment, profile, settings, weather, and news routes.
- Confirmed live headlines loaded from publisher RSS feeds and displayed publisher names and dates.
- Selected the Cricket news filter and confirmed cricket headlines appeared.
- Confirmed Indian Express and Times of India stories are prioritized ahead of other publishers, with publication time ordering within each group.
- Searched for a term with no matching headlines and confirmed the empty state appeared.
- Confirmed the weather page displayed current observations, outdoor-match advice, and five forecast days.
- Searched for Pune and confirmed the displayed location and forecast updated; restored the saved location to Mumbai afterward.
- Searched for an unknown city and confirmed the no-city-found message.
- Submitted invalid profile name and email values and confirmed inline validation; discarded the draft without saving.

## Limitations

- Automated tests exercise service logic and validation functions; there is no browser UI test framework configured.
- Responsive breakpoints and the UI's offline weather/news error states still need a manual check at mobile/tablet sizes and with the browser offline.
- News availability depends on publisher RSS feeds and a public CORS relay. Weather and news checks require internet access.
- Sports management data is seeded/localStorage-backed; the dashboard's simulated match is explicitly labeled and is not a live score feed.
