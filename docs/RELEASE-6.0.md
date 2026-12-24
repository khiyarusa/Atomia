# Atomia 6.0.0 — Living Colorful 3D Lab (2026-12-24)

## English

**v6 is the spacious, lively, deeper lab pass on top of the true-3D v5 core.** Less clutter, one clear
action per screen, generous spacing, purposeful motion everywhere, deeper hand-authored chemistry and
harder weak-system gates — still honest rule-based chemistry, no invented data, fa/en + RTL parity.

### Real, script-verified counts
- **118** elements, **85** hand-curated compounds (+8 in v6, including 8 structured SMILES entries),
  **82** hand-curated balanced reactions (+8 in v6), **19** missions in **6** story chains,
  **15** everyday chemistry bridges, **808** bilingual fa/en strings (parity-tested)
- **64** test files / **263** cases; beginner E2E fa + en; a11y checks across **52 screens** × fa/en ×
  dark/light; mobile 390×844 + color-blind simulation artifact
- **54** CI desktop screenshots (1280×800, fa/en × dark/light + tiers) + 36 compact 800×600 baselines +
  18 mobile 390×844 captures + 4 color-blind simulations; anti-paper proof + flat-fixture negative test
- **10** stages (60–69) with audit, declutter, perf, chemistry, modes, bug-sweep and handover docs

### What changed in 6.0
- **Design system 3.0:** roomy spacing scale, 8 meaningful mode hues (AA in dark + light), semantic
  info color, motion tokens 120/200/320/480 ms with spring/variants, animated controls (buttons, cards,
  toggles, sliding tabs, sliders with value bubbles, skeleton shimmer, tooltips, ambient orbs), refreshed
  Component Gallery; weak-tier + reduced-motion token variants.
- **Home simplified:** one primary CTA **Build a molecule**, two quieter paths (Play missions, Explore
  elements), living 3D water hero, calm 8-card mode grid with CSS-only mini visuals, daily molecule card,
  cross-mode quest progress ring, collapsed "Your journey" (level/streak/achievements/skins). Topbar slim:
  brand/back/room, palette, help `?`, theme, language, Settings sheet grouped Appearance / Motion &
  quality / Language / Accessibility / Data.
- **Livelier 3D lab:** builder tray search + recently used + drag-out ghost + valence meter + animated
  formula tokens + compound celebration + templates + Tidy layout + approximate Measure overlay; reaction
  pour/rise + warm/cool energy cues labelled visual-only; states live gauges + phase-change status;
  sandbox pooled trails with honest `particles / 360` counter; tier particle caps 500/2000/6000.
- **Deeper honest chemistry:** +8 curated compounds (propane, butane, urea, glycerol, ethylene glycol,
  potassium iodide, sodium nitrate, hydrogen bromide) and +8 balanced reactions (Fe+Cl₂, butane/CO
  combustion, KI+Cl₂, KNO₃ decomposition, HBr+NaOH, CuCl₂+NaOH, NH₄Cl+Ca(OH)₂) verified by tests;
  15 everyday bridges in Builder; rule-based plain-language explanation engine; palette search now covers
  elements, compounds and reactions with deep links to the 3D element card / Builder / Reactions Lab.
- **All 8 modes deepened + unified progression:** periodic quick filters + slide-in detail + add-to-builder/
  quiz-me; missions path map + 3-level hint ladder + animated stars + solvability test; quiz 6 generators
  (molecule, element, balance, flashcard, reaction product, state at 298 K), focus selector, optional
  timer, session summary + review links; gallery hover lift + duplicate + schema v3 export; daily molecule
  (deterministic date seed, offline) and cross-mode quests from real stats.
- **Weak systems first:** battery saver toggle forces Lite profile, soak growth gate tightened to 30 MB,
  perceived mode-switch median ≤ 300 ms gate added, bundle/TTI/draw-call/particle caps gated in CI;
  measured hot-loop benchmark kept (TS meets budget; no Rust/WASM rewrite without measured win).
- **Accessibility & robustness:** dialog focus traps + Esc restore, `?` shortcuts help, 500-atom builder
  cap with plain message, i18n/no-hardcoded/no-TODO tests, mobile + color-blind visual artifacts.
- **Release engineering:** CI installers (Windows exe+msi, Linux deb/AppImage/rpm, macOS dmg) with
  `SHA256SUMS.txt` and `atomia-6.0.0-screenshots.tar.gz`; quality/screenshots/perf/e2e/a11y gates.

### Installers (CI-built)
Windows `.exe` + `.msi`, Linux `.deb` / `.rpm` / `.AppImage`, macOS `.dmg`, plus checksums and screenshots
archive. Installers are **unsigned** (owner step: signing secrets/certificates still required).

### Honest limits
Rule-based valence/bonds + curated data only — no quantum/ab-initio claims. VSEPR-inspired idealised
layouts; measure overlay is approximate from that layout, not lab geometry. Phase boundaries use 1 atm
reference points; sandbox instruments are playful teaching models. Formula-only compounds are
recognised by formula only and explicitly say "structure not verified". Headless CI uses SwiftShader
software graphics, so GPU fps targets are reported with stall ceilings. NVDA/VoiceOver human testing
remains a manual checklist (no screen-reader session on the shared CI box). Installers unsigned.

### Creator corner
**Amin** — Telegram [@mozrd](https://t.me/mozrd) · Rubika @angosht0

## فارسی

**نسخه ۶ یک دوری تازه برای جادارتر، تمیزتر، زنده‌تر و عمیق‌تر کردن آزمایشگاه روی هسته سه‌بعدی v5 است.**
کنترل‌های کمتر، یک کنش اصلی روشن در هر صفحه، فاصله‌های سخاوتمندانه، حرکت هدفمند در همه‌جا، شیمی
دست‌نویس عمیق‌تر و دروازه‌های سخت‌تر برای سیستم‌های ضعیف — همچنان شیمی صادقانه بر پایه قواعد، بدون
داده ساختگی، با برابری کامل فارسی/انگلیسی و راست‌به‌چپ.

### شمار واقعی (تأییدشده با اسکریپت)
- **۱۱۸** عنصر، **۸۵** ترکیب دست‌چین (+۸ در v6 شامل ۸ ساختار SMILES)، **۸۲** واکنش موازنه‌شده دست‌چین
  (+۸ در v6)، **۱۹** مأموریت در **۶** زنجیره داستانی، **۱۵** پل شیمی روزمره، **۸۰۸** رشته دوزبانه
  fa/en (با تست برابری)
- **۶۴** فایل تست / **۲۶۳** مورد؛ سناریوی مبتدی fa+en؛ بررسی دسترس‌پذیری **۵۲ صفحه** × fa/en ×
  تیره/روشن؛ خروجی موبایل ۳۹۰×۸۴۴ + شبیه‌سازی کوررنگی
- **۵۴** اسکرین‌شات دسکتاپ CI (۱۲۸۰×۸۰۰) + ۳۶ پایه ۸۰۰×۶۰۰ + ۱۸ تصویر موبایل + ۴ شبیه‌سازی کوررنگی؛
  اثبات پیکسلی ضدکاغذ + تست منفی فیکسچر تخت
- **۱۰** مرحله (۶۰–۶۹) با اسناد ممیزی، مرتب‌سازی، کارایی، شیمی، حالت‌ها، رفع اشکال و تحویل

### تغییرات ۶٫۰
- **سیستم طراحی ۳٫۰:** مقیاس فاصله جادار، ۸ رنگ معنادار اتاق‌ها (AA در تیره و روشن)، رنگ معنایی،
  توکن‌های حرکت ۱۲۰/۲۰۰/۳۲۰/۴۸۰ میلی‌ثانیه، کنترل‌های متحرک (دکمه، کارت، کلید، زبانه، نوار با حباب
  مقدار، اسکلت بارگذاری، راهنما، ذرات محیطی)، گالری اجزا؛ حالت‌های ضعیف/کاهش حرکت.
- **صفحه اصلی ساده:** یک دکمه اصلی «ساختن مولکول»، دو مسیر آرام‌تر (مأموریت‌ها، کاوش عناصر)، مولکول
  آب سه‌بعدی زنده، شبکه ۸ کارت آرام اتاق‌ها با تصویرک‌های متحرک سبک، کارت مولکول امروز، حلقه مأموریت
  چنداتاقی، «سفر تو» جمع‌شده. نوار بالا سبک: برند/بازگشت/اتاق، جستجو، راهنما `?`، پوسته، زبان، تنظیمات
  گروه‌بندی‌شده در ظاهر / حرکت و کیفیت / زبان / دسترس‌پذیری / داده.
- **آزمایشگاه زنده‌تر:** جعبه اتم با جستجو، اخیرها، شبح کشیدن، سنجه رضایت پیوندی، توکن‌های فرمول
  متحرک، جشن کشف ترکیب، الگوهای سریع، مرتب‌سازی چیدمان و اندازه‌گیری تقریبی؛ انیمیشن ریختن و نشانه
  گرم/سرد واکنش با برچسب «فقط تصویری»؛ نشانگرهای زنده حالت‌ها + اعلام تغییر حالت؛ رد ذرات در جعبه آزاد
  با شمارنده صادقانه؛ سقف ذرات ۵۰۰/۲۰۰۰/۶۰۰۰ بر اساس رده.
- **شیمی صادقانه عمیق‌تر:** +۸ ترکیب دست‌نویس (پروپان، بوتان، اوره، گلیسرول، اتیلن گلیکول، پتاسیم
  یدید، سدیم نیترات، هیدروژن برومید) و +۸ واکنش موازنه‌شده (Fe+Cl₂، سوختن بوتان و CO، KI+Cl₂، تجزیه
  KNO₃، HBr+NaOH، CuCl₂+NaOH، NH₄Cl+Ca(OH)₂) با تست؛ ۱۵ پل شیمی روزمره؛ موتور توضیح ساده بر پایه
  قواعد؛ جستجوی فرمان‌ها شامل عنصر، ترکیب و واکنش با پیوند عمیق به کارت سه‌بعدی عنصر / مولکول‌ساز /
  آزمایشگاه واکنش.
- **تعمیق ۸ حالت + پیشرفت یکپارچه:** صافی‌های سریع جدول تناوبی + کارت کشویی + افزودن به سازنده/آزمون؛
  نقشه مأموریت + نردبان ۳ راهنما + ستاره متحرک + تست حل‌پذیری؛ آزمون با ۶ نوع سؤال (مولکول، عنصر،
  موازنه، کارت، فرآورده واکنش، حالت در ۲۹۸ کلوین)، انتخاب تمرکز، زمان‌سنج اختیاری، خلاصه دور + پیوند
  مرور؛ گالری با بالاآمدن کارت + کپی + خروجی طرح‌واره ۳؛ مولکول امروز قطعی آفلاین و مأموریت‌های
  چنداتاقی از آمار واقعی.
- **اول سیستم‌های ضعیف:** کلید ذخیره باتری کیفیت را سبک می‌کند، دروازه رشد حافظه خیساندن ۳۰ مگابایت،
  دروازه میانه جابه‌جایی اتاق ≤ ۳۰۰ میلی‌ثانیه، دروازه‌های باندل/TTI/فراخوان ترسیم/سقف ذرات؛ محک حلقه
  داغ حفظ شد (TS کافی بود؛ بازنویسی Rust/WASM بدون برد اندازه‌گیری‌شده انجام نشد).
- **دسترس‌پذیری و پایداری:** محبوس‌کردن فوکوس در پنجره‌ها + بازگشت با Esc، راهنمای میان‌برها با `?`،
  سقف ۵۰۰ اتم با پیام روشن، تست‌های i18n/بدون رشته ثابت/بدون TODO، خروجی بصری موبایل و کوررنگی.
- **انتشار:** نصب‌کننده‌های CI (ویندوز exe+msi، لینوکس deb/AppImage/rpm، مک dmg) همراه
  `SHA256SUMS.txt` و `atomia-6.0.0-screenshots.tar.gz`.

### نصب‌کننده‌ها (ساخته CI)
ویندوز `.exe` + `.msi`، لینوکس `.deb` / `.rpm` / `.AppImage`، مک `.dmg`، همراه چک‌سام و آرشیو
اسکرین‌شات‌ها. نصب‌کننده‌ها **امضا نشده‌اند** (گام مالک: کلیدها/گواهی امضا لازم است).

### محدودیت‌های صادقانه
فقط قواعد ظرفیت/پیوند + داده گردآوری‌شده — بدون ادعای کوانتومی/ab-initio. چیدمان‌های ایده‌آل
الهام‌گرفته از VSEPR؛ اندازه‌گیری تقریبی از همان چیدمان است نه هندسه آزمایشگاهی. مرز حالت‌ها در فشار
۱ اتمسفر؛ ابزارهای جعبه آزاد مدل آموزشی‌اند. ترکیب‌های فقط‌فرمولی فقط با فرمول شناخته می‌شوند و صریح
می‌گویند «ساختار بررسی نشد». CI بدون GPU از SwiftShader استفاده می‌کند و اهداف fps سخت‌افزار با سقف
توقف گزارش می‌شوند. آزمون انسانی NVDA/VoiceOver چک‌لیست دستی می‌ماند. نصب‌کننده‌ها امضا نشده‌اند.

### گوشه سازنده
**امین** — تلگرام [@mozrd](https://t.me/mozrd) · روبیکا @angosht0
