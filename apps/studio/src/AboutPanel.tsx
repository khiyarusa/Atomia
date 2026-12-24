import { appVersionText, t, type Lang } from "@atomia/ui";
const LIST_KEYS = ["limitsQuantum", "limitsVsepr", "limitsData", "limitsSafety", "limitsOffline"] as const;
export function AboutPanel({ lang, onReplayTour }: { lang: Lang; onReplayTour: () => void }) {
  return (
    <main className="about">
      <section className="panel-card about-card">
        <h1>{t("about", lang)} · {t("appName", lang)}</h1>
        <p>{t("aboutTagline", lang)}</p>
        <h2>{t("aboutLimitsTitle", lang)}</h2>
        <ul className="compact-list">{LIST_KEYS.map((key) => <li key={key}>{t(key, lang)}</li>)}</ul>
        <h2>{t("builtWith", lang)}</h2>
        <p className="muted small">{t("dataSources", lang)}</p>
        <p className="muted small">{t("limits", lang)}</p>
        <p className="muted small">{t("appVersion", lang).replace("{version}", appVersionText(lang))}</p>
        <button className="chip" onClick={onReplayTour}>{t("replayTour", lang)}</button>
        <div className="creator-corner">
          <h2>{t("creatorCorner", lang)}</h2>
          <p><strong>Amin (امین)</strong></p>
          <p>{t("telegram", lang)}: <a href="https://t.me/mozrd" target="_blank" rel="noreferrer" aria-label={t("creatorTelegramLabel", lang)}>@mozrd</a></p>
          <p>{t("rubika", lang)}: <a href="https://rubika.ir/angosht0" target="_blank" rel="noreferrer" aria-label={t("creatorRubikaLabel", lang)}>@angosht0</a></p>
          <p className="muted small">{t("license", lang)}</p>
        </div>
      </section>
    </main>
  );
}
