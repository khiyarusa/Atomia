import type { ModeId } from "@atomia/ui";

/**
 * Stage 62 — lightweight animated mini-visual for each mode card.
 * Pure CSS/DOM (no extra WebGL contexts), aria-hidden, pauses under reduced motion
 * and weak tier through styles-v6.css.
 */
export function ModeMiniVisual({ mode }: { mode: ModeId }) {
  switch (mode) {
    case "builder":
      return (
        <span className="mini-visual mini-builder" aria-hidden="true">
          <span className="mini-atom a1">O</span>
          <span className="mini-atom a2">H</span>
          <span className="mini-atom a3">H</span>
          <span className="mini-bond b1" />
          <span className="mini-bond b2" />
        </span>
      );
    case "reactions":
      return (
        <span className="mini-visual mini-reactions" aria-hidden="true">
          <span className="mini-flask"><span className="mini-liquid" /></span>
          <span className="mini-flask small"><span className="mini-liquid alt" /></span>
          <span className="mini-bubble bb1" />
          <span className="mini-bubble bb2" />
          <span className="mini-bubble bb3" />
        </span>
      );
    case "periodic":
      return (
        <span className="mini-visual mini-periodic" aria-hidden="true">
          {Array.from({ length: 12 }, (_, index) => <span key={index} className={`mini-tile t${index}`} />)}
        </span>
      );
    case "quests":
      return (
        <span className="mini-visual mini-quests" aria-hidden="true">
          <span className="mini-node n1">1</span>
          <span className="mini-path p1" />
          <span className="mini-node n2">2</span>
          <span className="mini-path p2" />
          <span className="mini-node n3 done">★</span>
        </span>
      );
    case "quiz":
      return (
        <span className="mini-visual mini-quiz" aria-hidden="true">
          <span className="mini-card q1">?</span>
          <span className="mini-card q2">✓</span>
          <span className="mini-card q3">H₂O</span>
        </span>
      );
    case "gallery":
      return (
        <span className="mini-visual mini-gallery" aria-hidden="true">
          <span className="mini-frame f1" />
          <span className="mini-frame f2" />
          <span className="mini-frame f3"><span className="mini-molecule-dot" /></span>
        </span>
      );
    case "sandbox":
      return (
        <span className="mini-visual mini-sandbox" aria-hidden="true">
          <span className="mini-box" />
          <span className="mini-particle p1" />
          <span className="mini-particle p2" />
          <span className="mini-particle p3" />
          <span className="mini-particle p4" />
        </span>
      );
    case "states":
      return (
        <span className="mini-visual mini-states" aria-hidden="true">
          <span className="mini-thermo"><span className="mini-mercury" /></span>
          <span className="mini-snow">❄</span>
          <span className="mini-steam s1" />
          <span className="mini-steam s2" />
        </span>
      );
    default:
      return null;
  }
}
