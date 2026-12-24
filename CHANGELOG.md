# Changelog

## 7.0.0 — Real Living 3D Lab (2026-12-24)

### English
- **Real scenes, not circles:** richer lab backdrop with bench grid, coloured glassware liquids, periodic-table
  wall poster and ambient dust; PBR atom materials with bump/roughness + rim; contact shadows; ACES OutputPass
  color pipeline fix; tier-gated bloom/DOF/vignette; deterministic closer framing for hero subjects.
- **Atom & molecule detail:** nucleus clusters (protons = Z, common-isotope neutrons), shell rings/electrons,
  highlighted valence shell in Periodic detail/spotlight; correct VSEPR angles; bond orders; collision-avoided
  labels; builder empty-state ethanol hologram; caffeine gallery/quiz pieces; ethanol builder capture.
- **Living lab:** pooled tier-budgeted ambient dust, brighter state particles, reaction flame/bubbles/steam
  effects driven by engine outcomes + teaching timeline scrub/pause/step, states temperature/pressure spacing
  and speed data model with monotonic property tests, reduced-motion calm scenes.
- **Screenshot truth gates:** per-shot provenance + sidecar JSON + live census; `scripts/v7-gates.mjs` enforces
  plan §5.2 floors on canvas regions, animation delta, cross-scene pHash diversity ≥12, census vs committed
  manifests, and four negative fixtures (plain circles/empty/flat/frozen) that must fail at every tier floor;
  contact sheet artifact; auto-refresh retired (explicit reviewed dispatch only); metrics + fixture tests.
- **UI & words:** home max 3 primary choices + quiet More labs disclosure; Comfortable/Compact spacing; creator
  corner links (Telegram @mozrd, Rubika @angosht0); copy lint purge list; 84-combo vertical-text DOM
  regression (0 violations, 9,575 elements) + random fa/en string property test; a11y 52 screens / 2,519 controls.
- **Engine depth & docs:** contracts doc + property tests (chemistry/layout/tiers/persistence/rendering),
  perf v7 report (initial JS 169,669 B gzip, TTI 1,876 ms, soak growth 0 B, weak p95 99.9 ms software GL),
  visual QA, handover v7, bug sweep v7.
- **Quality:** **72 test files / 304 tests**, Playwright E2E beginner en+fa (first molecule 7.1 s en / 7.7 s fa),
  62 desktop CI screenshots with sidecars + contact sheet + tiers, a11y/vertical-text gates green. Chemistry
  remains honest rule-based valence/bonds + curated data (not quantum); installers unsigned (owner step).

### فارسی
- **صحنه‌های واقعی به‌جای دایره‌های ساده:** پس‌زمینه آزمایشگاه با میز شبکه‌دار، شیشه‌آلات با مایع‌های رنگی،
  پوستر جدول تناوبی و غبار محیطی؛ متریال PBR با برجستگی/زبری و رینگ نور؛ سایه تماس؛ اصلاح خط رنگ ACES؛
  بلوم/عمق میدان/وینیت بر اساس رده؛ کادربندی نزدیک‌تر و قطعی برای سوژه اصلی.
- **جزئیات اتم و مولکول:** خوشه هسته (پروتون = Z و نوترون ایزوتوپ رایج)، پوسته‌ها و الکترون‌های متحرک و
  پوسته ظرفیتی برجسته در جزئیات جدول تناوبی؛ زاویه‌های VSEPR درست؛ مرتبه پیوند؛ برچسب بدون برخورد؛ شبح
  نمونه در مولکول‌ساز خالی؛ کافئین در گالری و آزمون؛ الگوی اتانول در ضبط مولکول‌ساز.
- **آزمایشگاه زنده:** غبار محیطی مخزنی بر اساس رده، ذرات حالت روشن‌تر، شعله/حباب/بخار واکنش از نتیجه موتور
  + خط زمانی آموزش (کشیدن/توقف/قدم)، مدل داده سرعت و فاصله حالت‌ها با تست‌های یکنواختی، آرام در کاهش حرکت.
- **دروازه‌های حقیقت تصویر:** سرشماری زنده + مانیفست کنار هر PNG؛ `scripts/v7-gates.mjs` کف‌های پلان §۵.۲ را
  روی ناحیه بوم، تغییر انیمیشن، تنوع صحنه‌ها ≥۱۲، سرشماری در برابر مانیفست و چهار نمونه منفی (دایره ساده،
  خالی، صاف، یخ‌زده) را در هر رده بررسی می‌کند؛ برگه تماس؛ حذف به‌روزرسانی خودکار؛ تست معیارها و نمونه‌ها.
- **رابط و کلمات:** صفحه اصلی حداکثر ۳ انتخاب اصلی + بخش آرام «بیشتر»؛ فاصله راحت/فشرده؛ پیوندهای سازنده
  در درباره؛ لینت متن؛ رگرسیون متن عمودی ۸۴ ترکیب (۰ تخلف در ۹٬۵۷۵ عنصر) + تست ویژگی رشته تصادفی؛ دسترس‌پذیری
  ۵۲ صفحه / ۲٬۵۱۹ کنترل.
- **عمق موتور و مستندات:** قراردادها + تست‌های ویژگی (شیمی/چیدمان/رده‌ها/ذخیره‌سازی/رندر)، گزارش کارایی
  نسخه ۷، کیفیت بصری، تحویل و رفع اشکال نسخه ۷.
- **کیفیت:** **۷۲ فایل تست / ۳۰۴ تست**، E2E مبتدی fa+en، ۶۲ تصویر CI با مانیفست کنار هر کدام + برگه تماس،
  دروازه‌های دسترس‌پذیری و متن عمودی سبز. شیمی همچنان قواعد ظرفیت/پیوند + داده گردآوری‌شده است (نه کوانتومی)؛
  نصب‌کننده‌ها بدون امضای دیجیتال (گام مالک).

## 6.0.0 — Living Colorful 3D Lab (2026-12-24)

### English
- **Stage 60 — truth audit + frozen baselines:** every v5 claim verified/marked; `docs/audit-v6.md`,
  `docs/declutter-v6.md` with CI-measured control counts and budgets; `docs/perf-v6.md`; 54 desktop
  baselines hashed + 36 compact 800×600 baselines and control inventory in CI artifact; flat fixture
  still fails anti-paper proof.
- **Stage 61 — design system 3.0:** roomy spacing, 8 mode hues (AA dark/light), semantic info, motion
  tokens 120/200/320/480 ms + springs, animated primitives (Toggle/Skeleton/Tooltip/Tabs/Slider),
  refreshed Component Gallery, ambient orbs/hero glow, weak/reduced-motion token variants.
- **Stage 62 — home & simplified entry:** one primary CTA + two quieter paths + 8-card calm mode grid
  with CSS-only living mini visuals; slim topbar; grouped Settings sheet; `?` shortcuts help; skeleton
  Suspense fallback; ErrorBoundary copy-diagnostics; fuzzy palette with settings/help actions and
  element deep-links; Continue chip 44px fix-forward.
- **Stage 63 — animated builder core:** tray search, recently used, drag-out ghost, valence meter,
  animated formula tokens, compound celebration, clear confirm, duplicate atom, bond list/export
  behind disclosures, double-click camera reset.
- **Stage 64 — living reactions/states/sandbox:** reaction pour/rise + swirl, exothermic/endothermic
  visual cues labelled visual-only; states live T/P/V gauges + phase-change status + logical RTL ticks;
  sandbox pooled atom trails (weak off) + honest particle counter; pooled tier caps 500/2000/6000;
  sound muted by default.
- **Stage 65 — chemistry depth:** +8 curated compounds (85 total) and +8 balanced reactions (82 total);
  15 everyday bridges; rule-based plain-language explanation engine; reaction search + deep links;
  molecule/gallery JSON schema v3 with legacy compatibility.
- **Stage 66 — all modes deepened + unified progression:** daily molecule, cross-mode quests from real
  stats; periodic quick filters/slide-in detail/add-to-builder/quiz-me; missions path map + 3-level
  hint ladder + star animation + solvability test; quiz 6 generators + focus + optional timer + session
  summary; gallery hover lift + duplicate; builder templates + Tidy layout + approximate Measure.
- **Stage 67 — weak systems first:** soak growth gate 30 MB, perceived mode-switch ≤300 ms gate,
  Battery saver Lite profile, particle caps enforced, perf/bundle gates green.
- **Stage 68 — a11y/i18n/hostile:** dialog focus traps, 500-atom cap + message, i18n/no-hardcoded/
  no-TODO tests, mobile 390×844 + color-blind simulation CI artifacts, a11y fixes, copy/bug-sweep docs.
- **Stage 69 — release 6.0.0:** version bumps, bilingual changelog/readmes/release notes, installer
  checksums + screenshots archive, handover doc, tag/release verification.
- **Quality:** 118 elements, 85 compounds, 82 reactions, 19 missions in 6 chains, 15 everyday bridges,
  808 bilingual strings, **64 test files / 263 cases**, 52-screen a11y + E2E fa/en, 54 desktop + 36
  compact + 18 mobile + 4 color-blind CI artifacts. Rule-based valence/bonds + curated data only;
  installers unsigned (owner step).

### فارسی
- **مرحله ۶۰ — ممیزی حقیقت و پایه‌های ثابت:** بررسی همه ادعاهای v5؛ `docs/audit-v6.md`،
  `docs/declutter-v6.md` با شمار کنترل‌های اندازه‌گیری‌شده CI و بودجه‌ها؛ `docs/perf-v6.md`؛ ۵۴ پایه
  دسکتاپ هش‌شده + ۳۶ پایه ۸۰۰×۶۰۰ و فهرست کنترل در خروجی CI؛ فیکسچر تخت همچنان رد می‌شود.
- **مرحله ۶۱ — سیستم طراحی ۳٫۰:** فاصله جادار، ۸ رنگ اتاق (AA تیره/روشن)، رنگ معنایی، توکن حرکت
  ۱۲۰/۲۰۰/۳۲۰/۴۸۰ms + فنر، اجزای متحرک (کلید/اسکلت/راهنما/زبانه/نوار)، گالری اجزای تازه، ذرات
  محیطی و درخشش قهرمان، حالت‌های ضعیف/کاهش حرکت.
- **مرحله ۶۲ — خانه و ورود ساده:** یک دکمه اصلی + دو مسیر آرام + شبکه ۸ کارتی با تصویرک‌های متحرک
  سبک؛ نوار بالای سبک؛ پنجره تنظیمات گروه‌بندی‌شده؛ راهنمای میان‌برها با `?`؛ اسکلت بارگذاری؛ کپی
  اطلاعات خطا؛ جستجوی فازی با تنظیمات/راهنما و پیوند عمیق عنصر؛ اصلاح هدف لمسی ۴۴px دکمه ادامه.
- **مرحله ۶۳ — هسته متحرک مولکول‌ساز:** جستجوی جعبه اتم، اخیرها، شبح کشیدن، سنجه رضایت پیوندی،
  توکن‌های فرمول متحرک، جشن کشف ترکیب، تأیید پاک‌کردن، کپی اتم، پنهان‌سازی فهرست پیوند/خروجی پشت
  بخش‌های بازشو، بازنشانی دوربین با دوبار کلیک.
- **مرحله ۶۴ — واکنش/حالت/جعبه زنده:** ریختن و چرخش واکنش + نشانه گرم/سرد با برچسب «فقط تصویری»؛
  نشانگرهای زنده T/P/V حالت‌ها + اعلام تغییر حالت + نشانه‌های منطقی RTL؛ رد ذرات جعبه (ضعیف خاموش) +
  شمارنده صادقانه ذرات؛ سقف رده‌ای ۵۰۰/۲۰۰۰/۶۰۰۰؛ صدا پیش‌فرض خاموش.
- **مرحله ۶۵ — عمق شیمی:** +۸ ترکیب دست‌چین (۸۵) و +۸ واکنش موازنه‌شده (۸۲)؛ ۱۵ پل شیمی روزمره؛
  موتور توضیح ساده بر پایه قواعد؛ جستجو و پیوند عمیق واکنش‌ها؛ طرح‌واره ۳ خروجی مولکول/گالری با
  سازگاری نسخه‌های قبلی.
- **مرحله ۶۶ — تعمیق ۸ حالت + پیشرفت یکپارچه:** مولکول امروز، مأموریت‌های چنداتاقی از آمار واقعی؛
  صافی سریع/کارت کشویی/افزودن به سازنده/آزمونم کن در جدول تناوبی؛ نقشه مسیر مأموریت + نردبان ۳ راهنما
  + ستاره متحرک + تست حل‌پذیری؛ ۶ نوع سؤال آزمون + تمرکز + زمان‌سنج اختیاری + خلاصه دور؛ بالاآمدن و
  کپی گالری؛ الگوهای سریع + مرتب‌سازی + اندازه‌گیری تقریبی سازنده.
- **مرحله ۶۷ — اول سیستم‌های ضعیف:** دروازه رشد خیساندن ۳۰MB، جابه‌جایی اتاق ≤۳۰۰ms، پروفایل سبک با
  ذخیره باتری، اعمال سقف ذرات، دروازه‌های کارایی/باندل سبز.
- **مرحله ۶۸ — دسترس‌پذیری/i18n/خصمانه:** محبوس‌کردن فوکوس پنجره‌ها، سقف ۵۰۰ اتم + پیام، تست‌های
  i18n/بدون رشته ثابت/بدون TODO، خروجی موبایل ۳۹۰×۸۴۴ + شبیه‌سازی کوررنگی، اصلاح‌های دسترس‌پذیری،
  اسناد کپی و رفع اشکال.
- **مرحله ۶۹ — انتشار ۶٫۰٫۰:** نسخه‌ها، تغییرات/README/یادداشت انتشار دوزبانه، چک‌سام نصب‌کننده‌ها +
  آرشیو اسکرین‌شات، سند تحویل، تأیید برچسب/انتشار.
- **کیفیت:** ۱۱۸ عنصر، ۸۵ ترکیب، ۸۲ واکنش، ۱۹ مأموریت در ۶ زنجیره، ۱۵ پل روزمره، ۸۰۸ رشته دوزبانه،
  **۶۴ فایل تست / ۲۶۳ مورد**، دسترس‌پذیری ۵۲ صفحه + E2E fa/en، ۵۴ دسکتاپ + ۳۶ فشرده + ۱۸ موبایل +
  ۴ کوررنگی در CI. فقط قواعد ظرفیت/پیوند + داده گردآوری‌شده؛ نصب‌کننده‌ها امضا نشده (گام مالک).

## 5.0.0 — True 3D Animated Colorful Lab (2026-12-23)

### English
- **Stage 50 — visual truth audit:** named why v4 looked like dry 2D paper (home had no 3D; 6/8
  modes bypassed Three.js with CSS/SVG/2D-canvas; builder had a flat SVG fallback; CI screenshots
  were frozen with reduced-motion; no anti-paper pixel test; weak tier disabled atom life). Baseline
  metrics + flat fixture negative test committed (`docs/audit-v5.md`, `scripts/visual-assert.mjs`).
- **Stage 51 — true 3D core:** one shared `MoleculeScene` (Three.js PBR clearcoat atoms, generated
  environment map, key/rim/fill/hemisphere lights, ACES tone mapping, shadows, perspective orbit/
  zoom/pan inertia, glossy 3D lab backdrop with bench/glassware/bokeh, day/night themes) on Home
  (animated hero water molecule), Builder, Gallery and Periodic detail; honest WebGL-unavailable
  message + text description + retry (no flat paper fallback); WebGL contexts force-released.
- **Stage 52 — animated atoms & bonds:** temperature-scaled idle breathing/wobble, springy bonds
  with damped settle, snap pop/glow, break bursts, hover raycast highlight + localized element badge,
  drag ghost bond preview, gentle invalid-bond shake + human hint, 3D charge halos with ± glyphs and
  legend, electron shells off by default on Lite.
- **Stage 53 — particles & living reactions:** pooled GPU particle system (fixed buffers, zero
  per-frame app allocations): bubbles, steam/smoke, precipitate, flame/glow, colour waves; 3D
  glassware reaction scene with lit liquid/sheen/flame/glow light; 3D states chamber where
  temperature/pressure change speed, spacing and colour with phase flashes; sandbox physics rendered
  with glossy instanced 3D atoms/bonds in glass vessels and 3D PNG export.
- **Stage 54 — lively colorful UI:** glass panels/topbar, springy lift, gradient hero title, element-
  true palette tiles with glossy spheres, mode/temperature-reactive accent lights, day/night lab
  themes, RTL-safe logical layout, reduced-motion calm-but-3D.
- **Stage 55 — all 8 modes in 3D:** periodic 3D element spotlight, quest 3D target molecule hologram,
  quiz 3D clue, gallery live turntable + real WebGL-rendered thumbnails + real-render PNG share
  card; every mode screenshot-proven.
- **Stage 56 — weak-system optimization:** adaptive Lite/Balanced/High/Ultra tiers (DPR caps
  1.0/1.5/2.0/2.0, Lite internal render scale 0.65), instancing/pooling/LOD, zero-allocation render
  loop checklist, 5-minute soak, draw-call/p95/TTI/bundle gates; measured hot-loop benchmark
  (TS sandbox 300-particle step 4.36 ms, layout 1.60 ms — TS kept, no Rust/WASM win needed yet).
- **Stage 57 — pixel proof in CI:** deterministic Playwright/SwiftShader captures, committed anti-
  paper thresholds (distinct colors, luminance gradient, specular, shadow/occlusion, edges, non-paper
  backdrop, 500 ms frame diff), flat 2D fixture negative test, CI artifacts + auto-refreshed
  `docs/screenshots/`.
- **Stage 58 — hostile/a11y/beginner:** hostile 3D suites, keyboard orbit/zoom/reset, live fa/en
  narration, reduced-motion scaling fix, colorblind-safe signals, 52-screen a11y gate, beginner E2E
  fa+en.
- **Stage 59 — release 5.0.0:** versions bumped, bilingual release notes, CI installers (Windows
  exe+msi, Linux deb/AppImage/rpm, macOS dmg) + screenshots archive, published and verified release.
- **Quality:** 118 elements, 77 compounds, 74 reactions, 19 missions in 6 chains, 655 bilingual
  strings, 54 tests / 210 cases, 54 CI screenshots; rule-based valence/bonds + curated data only
  (no quantum/ab-initio claims); installers unsigned (owner step).

### فارسی
- **مرحله ۵۰ — ممیزی حقیقت بصری:** ریشه «گرافیک کاغذی دوبعدی» v4 نام‌گذاری شد (صفحه اصلی بدون سه‌بعدی؛
  ۶ از ۸ حالت با CSS/SVG/بوم دوبعدی؛ بازگشت SVG تخت در مولکول‌ساز؛ اسکرین‌شات‌های CI با کاهش حرکت
  یخ‌زده؛ نبود تست پیکسلی ضدکاغذ؛ خاموش بودن زندگی اتم در کیفیت سبک). معیارهای پایه و فیکسچر تخت
  منفی ثبت شد.
- **مرحله ۵۱ — هسته سه‌بعدی واقعی:** یک صحنه مشترک Three.js (اتم‌های براق clearcoat، نقشه محیط
  تولیدشده، نورها، ACES، سایه، دوربین پرسپکتیو با چرخش/بزرگ‌نمایی/ inertia، پس‌زمینه آزمایشگاهی براق
  با میز/شیشه‌آلات/بوکه، پوسته روز/شب) در خانه (مولکول آب زنده)، مولکول‌ساز، گالری و جزئیات عنصر؛
  پیام صادقانه + توضیح متنی + تلاش دوباره در نبود WebGL (بدون بازگشت کاغذی)؛ آزادسازی زمینه‌های WebGL.
- **مرحله ۵۲ — اتم و پیوند زنده:** نفس/لرزش وابسته به دما، پیوندهای فنری با فرونشانی، پاپ/درخشش،
  ذرات شکستن، برچسب عنصر با هاور، پیش‌نمایش شبح پیوند، لرزش ملایم پیوند نامعتبر + راهنمای انسانی،
  هاله بار سه‌بعدی با علامت ± و راهنما؛ لایه‌های الکترونی در کیفیت سبک پیش‌فرض خاموش.
- **مرحله ۵۳ — ذرات و واکنش‌های زنده:** سامانه ذرات GPU مخزنی (بدون تخصیص در هر فریم): حباب، بخار/
  دود، رسوب، شعله/درخشش، موج رنگ؛ صحنه سه‌بعدی ظروف شیشه‌ای با مایع درخشان/شعله/نور؛ اتاقک سه‌بعدی
  حالت‌ها که دما/فشار سرعت، فاصله و رنگ را تغییر می‌دهد؛ فیزیک آزاد با اتم/پیوند سه‌بعدی براق و خروجی PNG.
- **مرحله ۵۴ — رابط رنگارنگ و زنده:** پنل‌های شیشه‌ای، بالاتر رفتن فنری، عنوان گرادیانی، کاشی‌های
  عنصر با کره براق، نور لهجه واکنشی به حالت/دما، پوسته‌های روز/شب، چیدمان RTL با ویژگی‌های منطقی و
  حالت آرام اما سه‌بعدی برای کاهش حرکت.
- **مرحله ۵۵ — همه ۸ حالت سه‌بعدی:** نورافکن سه‌بعدی عنصر در جدول تناوبی، شبح هدف سه‌بعدی مأموریت،
  سرنخ سه‌بعدی آزمون، گردان زنده گالری + بندانگشتی‌های رندر واقعی WebGL + کارت PNG از رندر واقعی؛
  همه حالت‌ها با اسکرین‌شات اثبات شدند.
- **مرحله ۵۶ — بهینه‌سازی سیستم ضعیف:** رده‌های تطبیقی (سقف DPR ۱/۱٫۵/۲/۲، مقیاس رندر داخلی ۰٫۶۵
  در سبک)، instancing/مخزن/LOD، چک‌لیست بدون تخصیص در حلقه رندر، خیساندن ۵ دقیقه‌ای، دروازه‌های
  TTI/حافظه/باندل/draw call/p95؛ محک حلقه‌های داغ (گام ۳۰۰ ذره TS ۴٫۳۶ms، چیدمان ۱٫۶۰ms — TS کافی
  بود و بازنویسی Rust/WASM بدون برد اندازه‌گیری‌شده انجام نشد).
- **مرحله ۵۷ — اثبات پیکسلی در CI:** ضبط قطعی Playwright/SwiftShader، آستانه‌های متعهد ضدکاغذ (تنوع رنگ،
  گرادیان روشنایی، هایلایت، سایه/عمق، لبه، پس‌زمینه غیرکاغذی، تفاوت دو فریم ۵۰۰ms)، تست منفی فیکسچر
  تخت، آرشیو CI و تازه‌سازی خودکار `docs/screenshots/`.
- **مرحله ۵۸ — عبور خصمانه/دسترس‌پذیری/مبتدی:** تست‌های خصمانه سه‌بعدی، چرخش/بزرگ‌نمایی با کیبورد،
  روایت زنده fa/en، اصلاح مقیاس متن با حرکت کمتر، نشانه‌های امن کوررنگی، دروازه ۵۲ صفحه‌ای دسترس‌پذیری،
  سناریوی مبتدی fa+en.
- **مرحله ۵۹ — انتشار ۵٫۰٫۰:** نسخه‌ها، یادداشت‌های دوزبانه، نصب‌کننده‌های CI (ویندوز exe+msi، لینوکس
  deb/AppImage/rpm، مک dmg) و آرشیو تصاویر، انتشار منتشرشده و تأییدشده.
- **کیفیت:** ۱۱۸ عنصر، ۷۷ ترکیب، ۷۴ واکنش، ۱۹ مأموریت در ۶ زنجیره، ۶۵۵ رشته دوزبانه، ۵۴ تست / ۲۱۰
  مورد، ۵۴ اسکرین‌شات CI؛ فقط قواعد ظرفیت/پیوند + داده گردآوری‌شده (بدون ادعای کوانتومی/ab-initio)؛
  نصب‌کننده‌ها امضانشده‌اند (کار مالک).

## 4.0.0 — The Living, Free, Complete Lab (2026-12-23)

### English
- **Truth audit & UI/UX 4.0 (Stages 40–41):** reproducible v4 inventory; canvas-first layout with
  floating glass panels, refreshed design tokens, first-run 5-minute checklist (skip/resumable),
  recents, favorites, hidden command palette (Ctrl/Cmd+K) with lazy data loading, and full empty/
  loading/error/offline/update states.
- **Living lab (Stage 42):** temperature-scaled atom breathing/wobble, bond spring/pop/glow/break
  particles, data-driven reaction effects (glow, colour wave, bubbles, precipitate, flame, smoke,
  steam, heat shimmer), day/night lab ambience, optional restrained sound, smooth camera with idle
  rotate, quality-tier scaling and reduced-motion support.
- **Freedom & tool belt (Stage 43):** sandbox raised to 360 particles with 4 containers, 12 addable
  elements, pour/mix tools, full tool belt and instruments, unlimited undo/redo, named save slots,
  branch/duplicate/rename/delete+undo, autosave + crash recovery, strict experiment import/export,
  PNG snapshots, and free-build analysis with honest unknown-molecule wording.
- **Chemistry depth (Stage 44):** **118** elements (ionization energy for first 20), **77**
  hand-curated compounds, **74** hand-curated balanced reactions, **19** missions in **6** chains;
  indicators, solubility, electrochemistry basics, organic functional groups, periodic trend
  explanations, yield/limiting-reagent and qualitative rate-factor teaching models, hazard guidance,
  and a test-enforced forbidden-content safety list.
- **Modes, progression & delight (Stage 45):** one new capability per mode (shape insight, reaction
  catalogue, trend chart, story-arc overview, quiz mistake review, gallery collections + compare,
  sandbox quick mixtures, states gas-law chart), XP/levels, streaks, daily suggestion, 9 achievements,
  and cosmetic lab skins earned by level.
- **Human texts (Stage 46):** 635 bilingual catalog strings rewritten warm and plain with fa/en parity,
  Persian-script and placeholder tests, error messages with cause + fix-it, and dismissible guided
  hints in every mode.
- **Optimization for weak systems (Stage 47):** dynamic resolution scaling, idle frame throttling,
  visibility pause, per-mode lazy chunks, command-palette lazy data, and installer size budgets in the
  Release workflow. Weak-profile CI: initial JS ≈81 KB gzip (budget 300 KB), total ≈339 KB gzip
  (budget 1.5 MB), FCP ≈1.0 s, TTI ≈2.2 s, flat 10 MB heap, 0 B soak growth.
- **Bug sweep, beginner proof, a11y & visual QA (Stage 48):** hostile-pass tests (rapid clicks,
  resize storms, mid-reaction language/theme switch, huge molecules, corrupt imports, offline),
  beginner E2E scenarios fa+en, a11y checks across **52 screens** including rem text scaling,
  reduced motion, color-safe tile signals and command palette, plus 54-image visual QA diff.
- **Quality:** **195 tests in 50 files** with 97.94% engine line coverage, Playwright E2E en+fa, a11y
  and perf gates all green in CI. Release 4.0.0 publishes Windows exe+msi, Linux deb/AppImage/rpm,
  macOS dmg and the 54-screenshot archive. Installers remain unsigned (owner step).

### فارسی
- **ممیزی صادقانه و رابط ۴٫۰ (مراحل ۴۰–۴۱):** فهرست بازتولیدپذیر v4؛ چیدمان بوم‌محور با پنل‌های
  شیشه‌ای، توکن‌های تازه، چک‌لیست ۵ دقیقه اول (قابل رد/ادامه)، اخیرها، موردعلاقه‌ها، پالت فرمان مخفی
  (Ctrl/Cmd+K) با بارگذاری تنبل داده و حالت‌های کامل خالی/بارگذاری/خطا/آفلاین/به‌روزرسانی.
- **آزمایشگاه زنده (مرحله ۴۲):** نفس/لرزش اتم وابسته به دما، فنر/پاپ/درخشش/شکستن پیوند، جلوه‌های
  داده‌محور واکنش (درخشش، موج رنگ، حباب، رسوب، شعله، دود، بخار و لرزش گرما)، فضای روز/شب آزمایشگاه،
  صدای اختیاری آرام، دوربین نرم با چرخش آرام، مقیاس با کیفیت و احترام به حرکت کمتر.
- **آزادی و جعبه‌ابزار (مرحله ۴۳):** سقف فیزیک آزاد ۳۶۰ ذره با ۴ ظرف، ۱۲ عنصر قابل افزودن، ابزار ریختن/
  هم‌زدن، جعبه‌ابزار و ابزارهای اندازه‌گیری کامل، بازگشت/از نو نامحدود، جای‌ذخیره نام‌دار، شاخه/کپی/
  تغییر نام/حذف با بازگشت، ذخیره خودکار و بازیابی، ورود/خروج سخت‌گیرانه آزمایش، عکس PNG و تحلیل
  ساخت آزاد با متن صادقانه برای مولکول ناشناخته.
- **عمق شیمی (مرحله ۴۴):** **۱۱۸** عنصر (انرژی یونش ۲۰ عنصر اول)، **۷۷** ترکیب دست‌چین، **۷۴** واکنش
  موازنه‌شده دست‌چین، **۱۹** مأموریت در **۶** زنجیره؛ شناساگرها، انحلال‌پذیری، مبانی الکتروشیمی، گروه‌های
  عاملی آلی، توضیح روندهای تناوبی، مدل‌های آموزشی بازده/واکنش‌دهنده محدودکننده و سرعت واکنش، راهنمای
  ایمنی و فهرست ممنوعه محتوا با تست.
- **حالت‌ها، پیشرفت و لذت (مرحله ۴۵):** یک توانایی تازه در هر حالت (بینش شکل، کاتالوگ واکنش، نمودار
  روند، نمای زنجیره داستان، مرور اشتباهات آزمون، مجموعه‌ها و مقایسه در گالری، ترکیب‌های سریع فیزیک
  آزاد، نمودار قانون گاز)، XP/سطح، زنجیره روزانه، پیشنهاد روز، ۹ دستاورد و پوسته‌های آرایشی آزمایشگاه.
- **متن‌های انسانی (مرحله ۴۶):** ۶۳۵ رشته دوزبانه بازنویسی گرم و ساده با برابری fa/en، تست خط فارسی و
  جای‌نگهدارها، پیام خطا با علت و راه‌حل و راهنمای آموزنده قابل‌بستن در همه حالت‌ها.
- **بهینه‌سازی برای سیستم‌های ضعیف (مرحله ۴۷):** مقیاس پویا رزولوشن، کاهش نرخ رندر بی‌کاری، توقف در
  پس‌زمینه، بارگذاری تنبل حالت‌ها و داده پالت، و بودجه اندازه نصب‌کننده در گردش‌کار انتشار. پروفایل
  کند CI: جی‌اس اولیه ≈۸۱ کیلوبایت gzip (بودجه ۳۰۰)، کل ≈۳۳۹ کیلوبایت (بودجه ۱٫۵ مگ)، FCP ≈۱ ثانیه،
  TTI ≈۲٫۲ ثانیه، حافظه ۱۰ مگابایت ثابت و رشد ۰ بایت در نشست طولانی.
- **شکار باگ، اثبات مبتدی، دسترس‌پذیری و QA بصری (مرحله ۴۸):** تست‌های عبور خصمانه (کلیک سریع، طوفان
  تغییر اندازه، تغییر زبان/پوسته وسط واکنش، مولکول‌های بزرگ، ورود خراب، آفلاین)، سناریوی مبتدی fa+en،
  بررسی دسترس‌پذیری **۵۲ صفحه** شامل مقیاس متن rem، حرکت کمتر، نشانه مستقل از رنگ و پالت فرمان، و
  مقایسه بصری ۵۴ تصویر.
- **کیفیت:** **۱۹۵ تست در ۵۰ فایل** با پوشش خطوط موتور ۹۷٫۹۴٪، E2E مبتدی fa+en، دسترس‌پذیری و کارایی
  همه سبز در CI. انتشار ۴٫۰٫۰ نصب‌کننده‌های ویندوز exe+msi، لینوکس deb/AppImage/rpm، مک dmg و آرشیو
  ۵۴ تصویر را منتشر می‌کند. نصب‌کننده‌ها امضانشده‌اند (کار مالک).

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
