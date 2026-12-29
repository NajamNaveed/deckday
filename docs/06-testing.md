# Testing

- Unit tests (Vitest) for PPTX editing and calculators.
- End-to-end tests (Playwright): upload, change, download, and error cases.
- `tests/fixtures/` holds sample decks we are allowed to share: from PowerPoint, Google Slides, Canva and AI generators, with existing animations, large media, broken files.
- For each PPTX release, open outputs in real PowerPoint and confirm no repair prompt and correct playback. Record the result.
- Test on Chrome, Safari and a low-end Android phone.
