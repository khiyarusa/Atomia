# Changelog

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
