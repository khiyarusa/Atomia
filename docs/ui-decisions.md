# UI decisions

Patterns recorded per screen (trigger → anchor → settle). Source: open-ui pattern study (patterns only, no copied code/assets).

## Stage 00 — Shell & Home
- Language toggle: trigger on topbar chip → anchored inline, no modal → spring settle 180ms; keyboard focusable, `dir`/`lang` updated together.
- Home path doors: hover/focus lift 4px spring → accent border per mode → reduced-motion disables transform. Max 3 big choices; footer holds limits + creator corner.
