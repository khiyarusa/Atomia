# Changelog

## 3.0.0 — Final Complete Professional Product (2026-12-23)

### English
- **Full-product audit (Stage 30):** committed reproducible inventory script wired into CI; hostile
  review published in `docs/audit-v3.md`.
- **Design system (Stage 31):** light + dark themes (WCAG AA token tests), theme toggle persisted,
  shared dialogs/toasts/empty-loading-error states, ErrorBoundary, offline + update banners, Gallery
  delete confirmation, dynamic version.
- **Graphics (Stage 32):** batched atlas labels, fresnel rim shell, contact shadow, lone pairs, charge
  labels, aromatic bond rendering, schematic orbital cloud toggle, per-tier shadow maps, camera pan,
  reaction particles, lab ambience, 2D schematic fallback + retry, Lite/Balanced/High/Ultra tiers with
  per-tier CI frame budgets on fixed scenes and ultra screenshots.
- **Content depth (Stage 33):** all 118 elements enriched (electron config, standard state, uses,
  hazards, measured/predicted provenance); **65** compounds incl. 3 isomer pairs + honest ambiguity;
  **64** reactions with 8 categories + energy direction (fixed 3 silently dropped reactions); pH,
  dilution and titration math + SolutionTools; stoichiometry/limiting-reagent card.
- **Modes depth (Stages 34–35):** builder charges/bond editor/removal/JSON import-export; reactions
  predict-first, replay, temperature effect; periodic filters/heatmaps/3D atom/compare; quests reset;
  quiz spaced repetition + per-topic mastery; gallery thumbnails/rename/filters; sandbox cap 220,
  degradation, step, load indicator; states observations/ticks/pressure note.
- **Performance & robustness (Stage 36):** shared bundle budget gate (initial ≤300 KB / total ≤1.5 MB
  gzip), TTI + 32-switch soak heap budgets, offline service worker, corrupt-save sanitizers, quota-safe
  storage, WebGL context-loss recovery, orientation resize.
- **Bug sweep & tests (Stage 37):** chemistry torture fuzz + state-machine fuzz; Playwright E2E beginner
  scenarios en+fa; a11y checks across 48 screens; fixed canonical hash bond-direction bug and 15 other
  defects (`docs/bug-sweep-v3.md`); **134 tests / 33 files**, engine coverage 98.09% lines.
- **Accessibility, i18n, beginner proof (Stage 38):** ≥44px touch targets, rem text scaling, focus
  management in periodic detail, reaction/phase/goal screen-reader narration, ✓/✗ answer markers,
  RTL/LTR formula checks, usability notes in `docs/usability-v3.md`.
- **Release 3.0.0 (Stage 39):** version 3.0.0 everywhere; README fa/en refreshed with real counts and
  CI screenshots; release notes fa/en; automated GitHub Release publishing with Windows exe+msi,
  Linux deb/rpm/AppImage, macOS dmg and CI screenshots archive. Installers remain unsigned (owner step).

### فارسی
- **ممیزی کامل محصول (مرحله ۳۰):** اسکریپت شمارش بازتولیدپذیر در CI؛ ممیزی صادقانه در `docs/audit-v3.md`.
- **سیستم طراحی (مرحله ۳۱):** پوسته روشن و تیره (تست کنتراست WCAG AA)، تغییر پوسته ذخیره‌شونده،
  پنجره/اعلان/حالت‌های خالی-بارگذاری-خطا، مرز خطا، نوار آفلاین و به‌روزرسانی، تأیید حذف در گالری،
  نمایش نسخه پویا.
- **گرافیک (مرحله ۳۲):** برچسب‌های دسته‌ای، حلقه نور فرنل، سایه تماس، جفت‌الکترون‌ها، بار اتم، پیوند
  آروماتیک، ابر اوربیتالی شمایی، سایه هر کیفیت، جابه‌جایی دوربین، جلوه‌های واکنش، فضای آزمایشگاه،
  حالت دوبعدی شمایی با تلاش دوباره و کیفیت‌های سبک/متعادل/بالا/فوق با بودجه فریم CI.
- **عمق محتوا (مرحله ۳۳):** ۱۱۸ عنصر کامل (آرایش الکترونی، حالت، کاربرد، ایمنی، منبع measured/predicted)؛
  **۶۵** ترکیب شامل ۳ جفت ایزومر با هشدار صادقانه؛ **۶۴** واکنش در ۸ دسته با جهت انرژی (رفع حذف خاموش
  ۳ واکنش)؛ ریاضی pH، رقیق‌سازی و تیتراسیون + ابزار محلول؛ کارت استوکیومتری/واکنش‌دهنده محدودکننده.
- **عمق حالت‌ها (مراحل ۳۴–۳۵):** بار/ویرایش پیوند/ورود-خروج JSON در مولکول‌ساز؛ پیش‌بینی/پخش دوباره/اثر
  دما در واکنش‌ها؛ صافی/نقشه حرارتی/اتم سه‌بعدی/مقایسه در جدول تناوبی؛ بازنشانی مأموریت؛ مرور فاصله‌دار
  و تسلط موضوعی در آزمون؛ تصویر بندانگشتی/تغییر نام/صافی در گالری؛ سقف ۲۲۰ ذره/کاهش نرم/یک قدم در
  فیزیک آزاد؛ مشاهده تغییر حالت و نکته فشار در حالت‌ها.
- **کارایی و پایداری (مرحله ۳۶):** بودجه مشترک بسته (اولیه ≤۳۰۰ کیلوبایت / کل ≤۱٫۵ مگابایت gzip)،
  بودجه TTI و نشست ۳۲سوئیچه، Service Worker آفلاین، پاک‌سازی ذخیره خراب، تحمل سهمیه، بازیابی WebGL،
  تغییر اندازه چرخش.
- **شکار باگ و تست (مرحله ۳۷):** فاز شیمی و ماشین حالت؛ E2E مبتدی fa+en با Playwright؛ بررسی
  دسترس‌پذیری ۴۸ صفحه؛ رفع باگ جهت پیوند در هش ساختار و ۱۵ ایراد دیگر (`docs/bug-sweep-v3.md`)؛
  **۱۳۴ تست / ۳۳ فایل** و پوشش موتور ۹۸٫۰۹٪ خطوط.
- **دسترس‌پذیری، i18n و اثبات مبتدی (مرحله ۳۸):** هدف لمسی ≥۴۴ پیکسل، مقیاس متن rem، مدیریت فوکوس
  جزئیات عنصر، روایت صفحه‌خوان نتیجه واکنش/حالت/هدف، نشانگر ✓/✗، بررسی RTL/LTR فرمول‌ها، یادداشت
  کاربردپذیری در `docs/usability-v3.md`.
- **انتشار ۳٫۰٫۰ (مرحله ۳۹):** نسخه ۳٫۰٫۰ همه‌جا؛ بازنویسی README fa/en با شمار واقعی و تصاویر CI؛
  یادداشت انتشار fa/en؛ انتشار خودکار GitHub Release با نصب‌کننده‌های ویندوز exe+msi، لینوکس
  deb/rpm/AppImage، مک dmg و آرشیو تصاویر CI. نصب‌کننده‌ها امضانشده‌اند (کار مالک).

## 2.0.0 — Depth, Beauty & Performance (2026-12-23)

### English
- **Deep audit & honest counts** — removed inflated loop-generated data; published exact counts:
  118 elements, 62 hand-curated compounds, 62 hand-curated balanced reactions, 17 hand-designed
  missions in 6 story chains.
- **Modern design system** — expanded dark-lab tokens, component gallery page (More → Design System),
  consistent empty/loading/error states, focus rings, RTL parity and reduced-motion support.
- **WebGL overhaul** — glossy clearcoat atoms, capped bond cylinders, electron-shell/orbital layer,
  ambient particle field, bloom on high tiers, soft vignette, smooth camera framing, drag-to-bond,
  manual + automatic quality tiers (low / medium / high / ultra).
- **Sourced chemistry content** — every compound/reaction has fa/en names, properties, uses, hazards,
  fun facts and a source note. Charge-balance helper and valence/atom-balance tests.
- **Every mode deepened** — builder redo + PNG share + discovery progress; reactions progress,
  recent discoveries, single-substance reactions, surprise me, copy summary; periodic progress and
  prev/next navigation; quiz all-time stats + reset; gallery search + showcase PNG share; sandbox
  mini challenges + undo; states guided presets + phase explanations; missions with stories,
  rewards and learning checks.
- **Performance** — all modes lazy-loaded, Three.js isolated in a lazy chunk, molecule layout
  offloaded to a Web Worker for >8 atoms, gzip/brotli asset sidecars, throttled CI perf report.
  Initial JS gzip ≈ 61 KB (budget 300 KB), total JS gzip ≈ 278 KB (budget 1.5 MB).
- **Quality** — fuzz builder tests, balancer property tests, jsdom UI interaction tests, regression
  suite, coverage gate (chem lines 97.89%, branches 94.81%, functions 98.21%), sandbox hotspot fix.
- **Visual QA** — 30 CI screenshots across every mode, language (en/fa) and WebGL tier; pixel diff
  report vs committed baseline; README gallery uses real CI images.
- **Release 2.0.0** — Windows/macOS/Linux installers built on GitHub Actions, tag `v2.0.0`.

### فارسی
- **ممیزی صادقانه و شمار واقعی** — داده‌های الگویی متورم حذف شد؛ شمار دقیق: ۱۱۸ عنصر، ۶۲ ترکیب
  دست‌چین، ۶۲ واکنش موازنه‌شده دست‌چین، ۱۷ مأموریت دست‌ساز در ۶ زنجیره داستانی.
- **سیستم طراحی مدرن** — توکن‌های کامل آزمایشگاه تیره، صفحه نمایشگاه اجزا (بیشتر → سیستم طراحی)،
  حالت‌های خالی/بارگذاری/خطا، حلقه فوکوس، برابری راست‌به‌چپ و احترام به حرکت کمتر.
- **بازطراحی گرافیک WebGL** — اتم‌های براق، پیوندهای استوانه‌ای با سرپوش، لایه‌های الکترونی/مدارها،
  ذرات محیطی، درخشش در کیفیت بالا، وینیت، دوربین نرم، انتخاب کیفیت خودکار و دستی.
- **محتوای شیمی با منبع** — نام، خواص، کاربرد، خطر، نکته جالب و یادداشت منبع برای هر ترکیب و واکنش؛
  تست‌های ظرفیت، پایستگی بار و موازنه اتم‌ها.
- **عمق همه حالت‌ها** — بازگشت به جلو و کارت PNG در مولکول‌ساز؛ پیشرفت و کشف‌های اخیر در واکنش‌ها؛
  پیشرفت و ناوبری عنصرها؛ آمار کل آزمون؛ جستجو در گالری؛ چالش‌های فیزیک آزاد؛ آزمایش‌های راهنمای
  حالت‌ها؛ مأموریت‌های داستانی با جایزه و بررسی یادگیری.
- **کارایی** — بارگذاری تنبل همه حالت‌ها، جداسازی Three.js، محاسبه چیدمان مولکول‌های بزرگ در
  Web Worker، فشرده‌سازی gzip/brotli و گزارش کارایی در CI با پروفایل کند.
- **کیفیت** — تست‌های فازی مولکول‌ساز، ویژگی‌های موازنه‌کننده، تست تعامل رابط کاربری، مجموعه
  رگرسیون، دروازه پوشش کد و رفع گلوگاه فیزیک آزاد.
- **بازبینی بصری** — ۳۰ تصویر CI برای همه حالت‌ها، دو زبان و همه کیفیت‌های WebGL با گزارش تفاوت
  پیکسلی؛ گالری README با تصاویر واقعی CI.
- **انتشار ۲٫۰٫۰** — نصب‌کننده‌های ویندوز/مک/لینوکس در GitHub Actions و برچسب `v2.0.0`.

## 1.0.0 — First release
- Initial 20-stage build: builder, reactions, periodic table, states, sandbox, quests, quiz, gallery,
  fa/en RTL, Tauri scaffold and CI pipeline.
