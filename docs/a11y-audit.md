# Accessibility & i18n audit

## Keyboard-only path
- Home: Tab reaches language, sound, More menu, three doors, Continue, tour button; Enter/Space activates.
- Molecule builder: atom palette buttons are native buttons; the "Connect two atoms" selects + Bond button give a keyboard-only path to bond atoms without canvas dragging. Bond mode toggles selection. Undo/Clear/Save are native buttons.
- Periodic table: every tile is a button with a localized accessible name; search + family pills are keyboard operable; Close returns to the table.
- Reactions Lab: two labeled selects + Mix button; result is announced with aria-live="polite".
- Quests, Quiz, Gallery, States, Sandbox: all controls are native form elements/buttons with labels.

## Screen-reader narration
- Builder includes an aria-live="polite" status region summarizing atom/bond counts, recognition result and save events.
- Reaction results and quiz feedback are live regions; tutorial steps use aria-live="polite".
- Chemical symbols and equations are isolated with LTR Unicode isolates inside RTL text.

## Contrast
- packages/ui/src/a11y.test.ts checks WCAG contrast ratios for theme text, muted text and the three mode accents against the lab background.
- Focus-visible rings use a 3px accent outline; doors and atom buttons add a soft glow.

## RTL & fa/en parity
- html[lang=fa] sets dir="rtl"; layout mirrors via logical properties and dir="ltr" is applied only to data/chemical canvases and equation strings.
- packages/ui/src/i18n.test.ts verifies every catalog key has non-empty English and Persian (Persian script) text and identical placeholders.
- All data schemas require both en and fa fields; tests validate every element, compound, reaction and quest.

## Motion & color
- prefers-reduced-motion disables all animations/transitions and stops sandbox auto-motion.
- Element tiles always show the symbol alongside color, so color is never the only signal.
