# Design

- Mobile first, from 360 px wide. Light and dark themes.
- One primary action per screen. The upload area is visible without scrolling.
- Every tool has empty, loading, success and error states. Errors say what to do next.
- Keyboard usable, visible focus, labelled controls, WCAG AA contrast, reduced motion respected.
- Performance targets on a mid-range phone: LCP under 2.5 s, CLS under 0.1, INP under 200 ms.
- Heavy libraries load only on the tool that uses them.

## Ads (from Phase 6)
At most two banners per page, in reserved space. No popups, autoplay, or ads between upload and download, or beside the download button.
