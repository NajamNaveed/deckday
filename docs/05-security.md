# Security

Treat every uploaded file as hostile.

- Check the ZIP structure and required PPTX parts, not only the extension.
- Limit total uncompressed size (300 MB) and entry count (5,000) to stop ZIP bombs.
- Never run macros or follow external links found in a file.
- Never insert file text as HTML.
- Set a Content Security Policy and HTTPS-only headers.
- From Phase 5: row level security on every table, tested so one user cannot read another's data. Service keys stay on the server.
- Check dependencies for known vulnerabilities before each release.
