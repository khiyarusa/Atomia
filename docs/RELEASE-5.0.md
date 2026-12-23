# Atomia 5.0.0 — True 3D Animated Colorful Lab (2026-12-23)

## English

**v5 is a FIX update for the v4 "dry 2D paper graphics" verdict.** Every molecule, reaction, particle
and atom view is now a real, animated, lit WebGL scene inside a colourful laboratory — and CI
screenshots prove it with pixel assertions that fail flat output.

### Real, script-verified counts
- **118** elements, **77** hand-curated compounds, **74** hand-curated balanced reactions, **19**
  missions in **6** story chains, **655** bilingual fa/en strings (parity-tested)
- **54** tests in **54** files / **210** cases; beginner E2E fa + en; a11y checks on **52 screens**
- **54** CI screenshots (all modes × fa/en × dark/light + periodic detail, menu, 4 WebGL tiers) +
  500 ms motion pairs; anti-paper proof report generated on every CI run
- **10** fix stages (50–59) with committed audit, bug-sweep and perf reports

### What changed in 5.0
- **True 3D everywhere:** shared Three.js lab core with glossy PBR clearcoat atoms, generated
  environment reflections, key/rim/fill/hemisphere lights, ACES tone mapping, soft shadows,
  perspective orbit/zoom/pan with inertia, glossy bench + glassware + bokeh lab backdrop, day/night
  lab themes. Home hero water molecule is alive before any click. Builder, Reactions, Periodic,
  Missions, Quiz, Gallery, Sandbox and States all use real 3D (no flat SVG/CSS molecule fallback).
- **Alive:** temperature-scaled atom breathing, springy bonds, snap/glow/break bursts, hover labels,
  ghost bond preview, gentle invalid-bond shake, charge halos with ± legend; pooled GPU particles
  for bubbles, steam, smoke, precipitate, flame/glow, colour waves; 3D glassware reaction lab;
  3D states chamber responding to temperature/pressure with phase flashes; glossy 3D sandbox.
- **Colourful & polished:** glass floating panels, gradient hero, element-true palette spheres,
  mode/temperature-reactive accent lighting, springy transitions, full fa/en + RTL.
- **Alive AND light:** adaptive Lite/Balanced/High/Ultra tiers (DPR caps 1.0/1.5/2.0/2.0, Lite
  internal 0.65 scale still shaded 3D), instancing/pooling, lazy Three.js chunk (~153 KB initial
  JS gzip upstream of this release run), 5-minute soak with 0 B growth, measured hot-loop benchmark
  (TS kept where budget is met; Rust/WASM only if benchmarked needed).
- **Pixel proof:** committed anti-paper thresholds on canvas regions — ≥40 distinct colors,
  luminance range ≥80, bright specular ≥0.6%, shadow ≥1.5%, edges ≥1.2%, non-paper backdrop,
  500 ms frame diff; a deliberate flat 2D fixture must fail (negative test).
- **Accessibility & robustness:** keyboard orbit/zoom/reset, localized live narration, reduced-motion
  calm 3D, colorblind-safe signs, honest WebGL-unavailable text description + retry, hostile suite.

### Installers (CI-built)
Windows `.exe` + `.msi`, Linux `.deb` / `.rpm` / `.AppImage`, macOS `.dmg`, plus
`atomia-5.0.0-screenshots.tar.gz` with all CI screenshots. Installers are **unsigned** (owner step).

### Honest limits
Rule-based valence/bonds + curated data only — no quantum/ab-initio claims. VSEPR-inspired idealised
layouts. Phase boundaries use 1 atm reference points. Sandbox instruments are playful teaching models.
Headless CI uses SwiftShader software graphics, so GPU frame-rate targets are reported with stall
ceilings rather than hardware fps claims. Installers unsigned.

### Creator corner
**Amin** — Telegram [@mozrd](https://t.me/mozrd) · Rubika @angosht0

## فارسی

**نسخه ۵ یک به‌روزرسانی اصلاحی برای داوری v4 («گرافیک کاغذی دوبعدی خشک») است.** هر نمای مولکول،
واکنش، ذره و اتم اکنون یک صحنه واقعی، متحرک و نورپردازی‌شده WebGL در آزمایشگاهی رنگارنگ است — و
اسکرین‌شات‌های CI این را با ادعاهای پیکسلی که خروجی تخت را رد می‌کنند اثبات می‌کنند.

### شمار واقعی (تأییدشده با اسکریپت)
- **۱۱۸** عنصر، **۷۷** ترکیب دست‌چین، **۷۴** واکنش موازنه‌شده دست‌چین، **۱۹** مأموریت در **۶** زنجیره،
  **۶۵۵** رشته دوزبانه fa/en (با تست برابری)
- **۵۴** تست در **۵۴** فایل / **۲۱۰** مورد؛ E2E مبتدی fa+en؛ بررسی دسترس‌پذیری **۵۲ صفحه**
- **۵۴** اسکرین‌شات CI (همه حالت‌ها × fa/en × تیره/روشن + جزئیات عنصر، منو، ۴ کیفیت WebGL) + جفت‌های
  حرکتی ۵۰۰ms؛ گزارش اثبات ضدکاغذ در هر اجرای CI
- **۱۰** مرحله اصلاحی (۵۰–۵۹) با گزارش‌های ممیزی، شکار باگ و کارایی متعهد

### تازه‌های ۵٫۰
- **سه‌بعدی واقعی در همه‌جا:** هسته مشترک Three.js با اتم‌های براق PBR clearcoat، بازتاب محیط تولیدشده،
  نورهای کلید/لبه/پرکننده/آسمان، ACES، سایه نرم، دوربین پرسپکتیو با چرخش/بزرگ‌نمایی/جابه‌جایی، میز
  براق + شیشه‌آلات + پس‌زمینه بوکه، پوسته روز/شب. مولکول آب زنده صفحه اصلی پیش از هر کلیک. مولکول‌ساز،
  واکنش‌ها، جدول تناوبی، مأموریت‌ها، آزمون، گالری، فیزیک آزاد و حالت‌ها همه سه‌بعدی واقعی‌اند.
- **زنده:** نفس اتم وابسته به دما، پیوند فنری، پاپ/درخشش/شکستن، برچسب هاور، پیش‌نمایش شبح پیوند، لرزش
  ملایم پیوند نامعتبر، هاله بار با علامت ±؛ ذرات GPU مخزنی برای حباب، بخار، دود، رسوب، شعله/درخشش و
  موج رنگ؛ آزمایشگاه شیشه‌ای سه‌بعدی؛ اتاقک حالت‌ها با واکنش به دما/فشار؛ فیزیک آزاد براق سه‌بعدی.
- **رنگارنگ و صیقلی:** پنل‌های شیشه‌ای شناور، عنوان گرادیانی، کره‌های براق پالت عنصر، نور لهجه واکنشی،
  گذارهای فنری، fa/en کامل و RTL.
- **زنده و سبک:** رده‌های تطبیقی سبک/متعادل/بالا/فوق (سقف DPR ۱/۱٫۵/۲/۲، مقیاس داخلی ۰٫۶۵ در سبک
  هنوز سه‌بعدی سایه‌دار)، instancing/مخزن، چانک تنبل Three.js، خیساندن ۵ دقیقه‌ای با رشد ۰ بایت، محک
  حلقه‌های داغ (TS کافی ماند؛ Rust/WASM فقط اگر محک نیاز نشان دهد).
- **اثبات پیکسلی:** آستانه‌های متعهد ضدکاغذ روی ناحیه بوم — ≥۴۰ رنگ متمایز، بازه روشنایی ≥۸۰،
  هایلایت ≥۰٫۶٪، سایه ≥۱٫۵٪، لبه ≥۱٫۲٪، پس‌زمینه غیرکاغذی، تفاوت فریم ۵۰۰ms؛ فیکسچر تخت عمدی باید
  رد شود.
- **دسترس‌پذیری و پایداری:** چرخش/بزرگ‌نمایی با کیبورد، روایت زنده بومی، سه‌بعدی آرام با کاهش حرکت،
  نشانه‌های امن کوررنگی، توضیح متنی صادقانه + تلاش دوباره در نبود WebGL، مجموعه تست خصمانه.

### نصب‌کننده‌ها (ساخته CI)
ویندوز `.exe` + `.msi`، لینوکس `.deb` / `.rpm` / `.AppImage`، مک `.dmg` و
`atomia-5.0.0-screenshots.tar.gz` با همه اسکرین‌شات‌های CI. نصب‌کننده‌ها **امضانشده‌اند** (کار مالک).

### محدودیت‌های صادقانه
فقط قواعد ظرفیت/پیوند + داده گردآوری‌شده — بدون ادعای کوانتومی/ab-initio. چیدمان‌های ایده‌آل الهام‌گرفته
از VSEPR. مرز فازها بر نقاط مرجع ۱ اتمسفر. ابزارهای فیزیک آزاد مدل‌های آموزشی‌اند. CI بدون GPU از
SwiftShader استفاده می‌کند؛ بنابراین اهداف نرخ فریم سخت‌افزاری با سقف‌های توقف گزارش می‌شوند. نصب‌کننده‌ها
امضانشده‌اند.

### گوشه سازنده
**امین** — تلگرام [@mozrd](https://t.me/mozrd) · روبیکا @angosht0
