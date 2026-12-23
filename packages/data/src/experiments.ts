import type { ExperimentData, ExperimentStep, LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });
const step = (id: string, title: LocalizedText, instruction: LocalizedText, hint: LocalizedText, completion: ExperimentStep["completion"]): ExperimentStep => ({ id, title, instruction, hint, completion });
const check = (en: string, fa: string, optionsEn: string[], optionsFa: string[], correctIndex: number) => ({
  question: loc(en, fa),
  options: optionsEn.map((option, i) => loc(option, optionsFa[i])),
  correctIndex
});
const MISSIONS: ExperimentData[] = [
  // Chain 1 — The Water Lab (beginner-friendly build path)
  {
    id: "quest-build-1", chain: "The Water Lab", curation: "curated", difficulty: "beginner", stars: 1, target: "H2O", unlockAfter: null,
    title: loc("Mission 1: Build a water molecule", "مأموریت ۱: یک مولکول آب بساز"),
    story: loc("A drop of rain landed on your lab bench. Can you rebuild what it is made of?", "قطره بارانی روی میز آزمایشگاه افتاد. می‌توانی بسازی که از چه ساخته شده؟"),
    summary: loc("Add one oxygen and two hydrogens, then snap two bonds.", "یک اکسیژن و دو هیدروژن اضافه کن و دو پیوند بساز."),
    goal: loc("Every atom should be happy: oxygen wants 2 bonds, each hydrogen wants 1.", "هر اتم باید راضی باشد: اکسیژن ۲ پیوند و هر هیدروژن ۱ پیوند می‌خواهد."),
    reward: loc("Raindrop badge — you can build any simple molecule now.", "نشان قطره باران — حالا می‌توانی هر مولکول ساده‌ای بسازی."),
    steps: [
      step("s1", loc("Add oxygen", "اکسیژن اضافه کن"), loc("Press Start with Oxygen (or tap O in the atom palette).", "دکمه شروع با اکسیژن را بزن (یا O را در جعبه اتم‌ها انتخاب کن)."), loc("The big button in the middle of the empty stage adds oxygen for you.", "دکمه بزرگ وسط صفحه خالی، اکسیژن را برایت اضافه می‌کند."), "build"),
      step("s2", loc("Add two hydrogens", "دو هیدروژن اضافه کن"), loc("Tap H in the atom palette twice.", "دو بار H را در جعبه اتم‌ها بزن."), loc("You should now have 3 atoms and 0 bonds.", "حالا باید ۳ اتم و ۰ پیوند داشته باشی."), "build"),
      step("s3", loc("Snap the bonds and read the card", "پیوندها را بساز و کارت را بخوان"), loc("Drag from oxygen to each hydrogen, then read the Water card.", "از اکسیژن به هر هیدروژن بکش، سپس کارت آب را بخوان."), loc("If dragging is hard, use Connect two atoms in the panel.", "اگر کشیدن سخت است، از «اتصال دو اتم» در پنل استفاده کن."), "build")
    ],
    learningCheck: check("What is the formula of water?", "فرمول آب چیست؟", ["CO2", "H2O", "O2"], ["CO2", "H2O", "O2"], 1)
  },
  {
    id: "quest-build-2", chain: "The Water Lab", curation: "curated", difficulty: "easy", stars: 1, target: "CH4", unlockAfter: "quest-build-1",
    title: loc("Mission 2: Build methane", "مأموریت ۲: متان بساز"),
    story: loc("The stove in the corner burns natural gas. Its main molecule has a carbon in the center.", "اجاق گوشه اتاق گاز طبیعی می‌سوزاند. مولکول اصلی‌اش یک کربن در مرکز دارد."),
    summary: loc("Connect one carbon to four hydrogens.", "یک کربن را به چهار هیدروژن وصل کن."),
    goal: loc("Carbon wants 4 bonds and each hydrogen wants 1.", "کربن ۴ پیوند و هر هیدروژن ۱ پیوند می‌خواهد."),
    reward: loc("Spark badge — tetrahedral shapes unlocked.", "نشان جرقه — شکل‌های چهاروجهی باز شد."),
    steps: [
      step("s1", loc("Add carbon and four hydrogens", "کربن و چهار هیدروژن اضافه کن"), loc("Add C once and H four times.", "یک بار C و چهار بار H اضافه کن."), loc("Use the atom palette on the right.", "از جعبه اتم‌ها در سمت راست استفاده کن."), "build"),
      step("s2", loc("Bond them all to carbon", "همه را به کربن وصل کن"), loc("Snap four bonds from carbon to each hydrogen.", "چهار پیوند از کربن به هر هیدروژن بساز."), loc("The bond happiness panel turns green when all atoms are satisfied.", "وقتی همه اتم‌ها راضی باشند پنل رضایت پیوندی سبز می‌شود."), "build")
    ],
    learningCheck: check("How many bonds does carbon make in methane?", "کربن در متان چند پیوند می‌سازد؟", ["2", "3", "4"], ["۲", "۳", "۴"], 2)
  },
  {
    id: "quest-build-3", chain: "The Water Lab", curation: "curated", difficulty: "easy", stars: 2, target: "CO2", unlockAfter: "quest-build-2",
    title: loc("Mission 3: Build carbon dioxide", "مأموریت ۳: کربن دی‌اکسید بساز"),
    story: loc("Blow gently on a cold window and it fogs up. You just made a familiar gas.", "آرام روی شیشه سرد فوت کن تا بخار بگیرد. تو همین حالا گازی آشنا ساختی."),
    summary: loc("Place carbon between two oxygens with double bonds.", "کربن را بین دو اکسیژن با پیوند دوگانه قرار بده."),
    goal: loc("Open Advanced and choose Double bond for the two C=O bonds.", "بخش پیشرفته را باز کن و برای دو پیوند C=O حالت دوگانه را انتخاب کن."),
    reward: loc("Fizz badge — double bonds unlocked.", "نشان گاز — پیوندهای دوگانه باز شد."),
    steps: [
      step("s1", loc("Add one carbon and two oxygens", "یک کربن و دو اکسیژن اضافه کن"), loc("Add C, O, O.", "C، O، O را اضافه کن."), loc("Order does not matter.", "ترتیب مهم نیست."), "build"),
      step("s2", loc("Use double bonds", "پیوند دوگانه بساز"), loc("Open Advanced, pick Double, then connect carbon to both oxygens.", "پیشرفته را باز کن، دوگانه را انتخاب کن و کربن را به هر دو اکسیژن وصل کن."), loc("Each oxygen then has 2 bonds and carbon has 4.", "آنگاه هر اکسیژن ۲ پیوند و کربن ۴ پیوند دارد."), "build")
    ],
    learningCheck: check("In CO2, what bond joins carbon to each oxygen?", "در CO2 چه پیوندی کربن را به هر اکسیژن وصل می‌کند؟", ["Single bond", "Double bond", "Triple bond"], ["پیوند یگانه", "پیوند دوگانه", "پیوند سه‌گانه"], 1)
  },
  {
    id: "quest-build-4", chain: "The Water Lab", curation: "curated", difficulty: "medium", stars: 3, target: "C2H6O", unlockAfter: "quest-build-3",
    title: loc("Mission 4: Build ethanol", "مأموریت ۴: اتانول بساز"),
    story: loc("The hand sanitiser bottle lists ethanol. It has a small two-carbon chain with an oxygen end.", "روی بطری ضدعفونی‌کننده اتانول نوشته شده. زنجیره کوچکی از دو کربن با انتهای اکسیژن‌دار دارد."),
    summary: loc("Connect C–C–O and satisfy the six hydrogens.", "C–C–O را وصل کن و شش هیدروژن را راضی نگه دار."),
    goal: loc("Two carbons each want 4 bonds; oxygen wants 2.", "هر کربن ۴ پیوند و اکسیژن ۲ پیوند می‌خواهد."),
    reward: loc("Lab coat badge — first organic molecule built.", "نشان روپوش آزمایشگاه — اولین مولکول آلی را ساختی."),
    steps: [
      step("s1", loc("Add the heavy atoms", "اتم‌های سنگین را اضافه کن"), loc("Add C, C and O and bond C–C–O.", "C، C و O را اضافه کن و C–C–O را وصل کن."), loc("Connect two atoms is easier for a chain.", "برای زنجیره «اتصال دو اتم» راحت‌تر است."), "build"),
      step("s2", loc("Fill the free slots with H", "جای‌های خالی را با H پر کن"), loc("Add six hydrogens: three on the first carbon, two on the second, one on oxygen.", "شش هیدروژن اضافه کن: سه روی کربن اول، دو روی کربن دوم، یکی روی اکسیژن."), loc("Watch the bond happiness panel for the exact count.", "شمار دقیق را از پنل رضایت پیوندی ببین."), "build")
    ],
    learningCheck: check("Which atom in ethanol carries the OH group?", "در اتانول گروه OH روی کدام اتم است؟", ["Carbon", "Oxygen", "Hydrogen"], ["کربن", "اکسیژن", "هیدروژن"], 1)
  },
  // Chain 2 — Reactions that fizz, burn and change colour
  {
    id: "quest-react-1", chain: "Reaction Detective", curation: "curated", difficulty: "beginner", stars: 1, target: "H2+O2", unlockAfter: null,
    title: loc("Mission 1: The disappearing hydrogen flame", "مأموریت ۱: شعله ناپدیدشونده هیدروژن"),
    story: loc("A pale flame burned and left clear droplets on cold glass. Which gases met?", "شعله کم‌رنگی سوخت و قطرات شفاف روی شیشه سرد گذاشت. کدام گازها به هم رسیدند؟"),
    summary: loc("Mix hydrogen and oxygen in the Reactions Lab.", "در آزمایشگاه واکنش، هیدروژن و اکسیژن را مخلوط کن."),
    goal: loc("Read the balanced equation 2H2 + O2 → 2H2O and the safety note.", "معادله موازنه‌شده 2H2 + O2 → 2H2O و نکته ایمنی را بخوان."),
    reward: loc("Flame badge — you balanced your first synthesis.", "نشان شعله — اولین سنتز خود را موازنه کردی."),
    steps: [
      step("s1", loc("Pick the gases", "گازها را انتخاب کن"), loc("Choose H2 in Flask A and O2 in Flask B (or press the H2 + O2 suggestion).", "در ارلن A گاز H2 و در ارلن B گاز O2 را انتخاب کن (یا پیشنهاد H2 + O2 را بزن)."), loc("Both gases are colourless, so the mystery is in what they make.", "هر دو گاز بی‌رنگ‌اند، پس راز در چیزی است که می‌سازند."), "react"),
      step("s2", loc("Mix and explain", "مخلوط کن و توضیح بده"), loc("Press Mix, then read why water forms and why flames are dangerous.", "دکمه مخلوط کن را بزن، سپس بخوان چرا آب تشکیل می‌شود و چرا شعله خطرناک است."), loc("The equation tells you two H2 molecules need one O2.", "معادله می‌گوید دو مولکول H2 به یک O2 نیاز دارند."), "react")
    ],
    learningCheck: check("What product forms when hydrogen burns in oxygen?", "وقتی هیدروژن در اکسیژن می‌سوزد چه محصولی تشکیل می‌شود؟", ["Water", "Carbon dioxide", "Ammonia"], ["آب", "کربن دی‌اکسید", "آمونیاک"], 0)
  },
  {
    id: "quest-react-2", chain: "Reaction Detective", curation: "curated", difficulty: "easy", stars: 2, target: "CH3COOH+NaHCO3", unlockAfter: "quest-react-1",
    title: loc("Mission 2: The kitchen volcano", "مأموریت ۲: آتشفشان آشپزخانه"),
    story: loc("Vinegar poured onto baking soda foamed up. What gas escaped?", "سرکه روی جوش شیرین ریخته شد و کف کرد. چه گازی خارج شد؟"),
    summary: loc("Mix acetic acid (vinegar) and sodium bicarbonate (baking soda).", "استیک اسید (سرکه) و سدیم بی‌کربنات (جوش شیرین) را مخلوط کن."),
    goal: loc("Identify the gas that makes the bubbles and write its formula.", "گازی که حباب می‌سازد را بشناس و فرمولش را بنویس."),
    reward: loc("Bubble badge — carbonate chemistry unlocked.", "نشان حباب — شیمی کربنات‌ها باز شد."),
    steps: [
      step("s1", loc("Find the reactants", "واکنش‌دهنده‌ها را پیدا کن"), loc("Choose CH3COOH in Flask A and NaHCO3 in Flask B.", "در ارلن A استیک اسید و در ارلن B جوش شیرین را انتخاب کن."), loc("Use the Try these suggestion CH3COOH + NaHCO3 if you want.", "اگر خواستی از پیشنهاد CH3COOH + NaHCO3 استفاده کن."), "react"),
      step("s2", loc("Observe the foam", "کف را مشاهده کن"), loc("Press Mix and read the observations and equation.", "مخلوط کن را بزن و مشاهدات و معادله را بخوان."), loc("Count the carbon atoms on both sides: they must match.", "اتم‌های کربن دو طرف را بشمار: باید برابر باشند."), "react")
    ],
    learningCheck: check("Which gas makes baking soda and vinegar fizz?", "کدام گاز باعث حباب جوش شیرین و سرکه می‌شود؟", ["Oxygen", "Carbon dioxide", "Hydrogen"], ["اکسیژن", "کربن دی‌اکسید", "هیدروژن"], 1)
  },
  {
    id: "quest-react-3", chain: "Reaction Detective", curation: "curated", difficulty: "medium", stars: 3, target: "Zn+CuSO4", unlockAfter: "quest-react-2",
    title: loc("Mission 3: The blue colour thief", "مأموریت ۳: دزد رنگ آبی"),
    story: loc("A grey zinc strip dropped into bright blue copper sulfate solution. The blue faded.", "نوار خاکستری روی در محلول آبی روشن مس سولفات انداخته شد. رنگ آبی کم‌رنگ شد."),
    summary: loc("Mix zinc with copper sulfate and watch a displacement reaction.", "روی را با مس سولفات مخلوط کن و واکنش جایگزینی را ببین."),
    goal: loc("Explain why zinc replaces copper using the reactivity idea.", "با ایده واکنش‌گری توضیح بده چرا روی جای مس را می‌گیرد."),
    reward: loc("Copper badge — displacement chemistry unlocked.", "نشان مس — شیمی جایگزینی باز شد."),
    steps: [
      step("s1", loc("Mix the metal and salt", "فلز و نمک را مخلوط کن"), loc("Choose Zn and CuSO4, then press Mix.", "Zn و CuSO4 را انتخاب کن و مخلوط کن را بزن."), loc("Zinc is more reactive than copper.", "روی از مس واکنش‌گرتر است."), "react"),
      step("s2", loc("Read the colour clue", "سرنخ رنگ را بخوان"), loc("Note the colour change and where the copper goes.", "تغییر رنگ و محل رفتن مس را یادداشت کن."), loc("Solid copper appears while zinc dissolves.", "مس جامد ظاهر می‌شود در حالی که روی حل می‌شود."), "react")
    ],
    learningCheck: check("In Zn + CuSO4, which metal is displaced?", "در Zn + CuSO4 کدام فلز جایگزین می‌شود؟", ["Zinc", "Copper", "Both stay"], ["روی", "مس", "هر دو می‌مانند"], 1)
  },
  // Chain 3 — Periodic table explorers
  {
    id: "quest-explore-1", chain: "Element Atlas", curation: "curated", difficulty: "beginner", stars: 1, target: "H", unlockAfter: null,
    title: loc("Mission 1: Meet hydrogen", "مأموریت ۱: با هیدروژن آشنا شو"),
    story: loc("Every star began with hydrogen. Find the lightest element in the table.", "هر ستاره با هیدروژن آغاز شد. سبک‌ترین عنصر جدول را پیدا کن."),
    summary: loc("Find hydrogen, open its card and read one fact aloud.", "هیدروژن را پیدا کن، کارتش را باز کن و یک نکته را بلند بخوان."),
    goal: loc("Notice hydrogen's single electron shell.", "تک‌لایه الکترونی هیدروژن را ببین."),
    reward: loc("Star badge — the atlas is open.", "نشان ستاره — اطلس باز شد."),
    steps: [
      step("s1", loc("Search and open", "جستجو و باز کن"), loc("Search H in the periodic table and tap hydrogen.", "در جدول تناوبی H را جستجو کن و روی هیدروژن بزن."), loc("Use the search box above the table.", "از کادر جستجوی بالای جدول استفاده کن."), "explore"),
      step("s2", loc("Read its card", "کارتش را بخوان"), loc("Read the fun fact and the number of electron shells.", "نکته جالب و تعداد لایه‌های الکترونی را بخوان."), loc("Hydrogen has only one shell with one electron.", "هیدروژن فقط یک لایه با یک الکترون دارد."), "explore")
    ],
    learningCheck: check("How many protons does hydrogen have?", "هیدروژن چند پروتون دارد؟", ["1", "2", "8"], ["۱", "۲", "۸"], 0)
  },
  {
    id: "quest-explore-2", chain: "Element Atlas", curation: "curated", difficulty: "easy", stars: 2, target: "Fe", unlockAfter: "quest-explore-1",
    title: loc("Mission 2: Meet iron, the blood metal", "مأموریت ۲: با آهن، فلز خون آشنا شو"),
    story: loc("Your blood carries oxygen using iron. Find it in the transition metals.", "خون تو با آهن اکسیژن حمل می‌کند. آن را میان فلزهای واسطه پیدا کن."),
    summary: loc("Find iron (Fe), open its card and check its melting point.", "آهن (Fe) را پیدا کن، کارتش را باز کن و نقطه ذوبش را ببین."),
    goal: loc("Compare iron's melting point with room temperature.", "نقطه ذوب آهن را با دمای اتاق مقایسه کن."),
    reward: loc("Magnet badge — transition metals explored.", "نشان آهنربا — فلزهای واسطه کاوش شدند."),
    steps: [
      step("s1", loc("Find Fe", "Fe را پیدا کن"), loc("Search Fe and open its detail card.", "Fe را جستجو کن و کارت جزئیاتش را باز کن."), loc("Iron is in period 4, group 8.", "آهن در تناوب ۴ و گروه ۸ است."), "explore"),
      step("s2", loc("Read two numbers", "دو عدد را بخوان"), loc("Read atomic mass and melting point from the card.", "جرم اتمی و نقطه ذوب را از کارت بخوان."), loc("Numbers are shown with their labels in your language.", "اعداد با برچسب زبان تو نمایش داده می‌شوند."), "explore")
    ],
    learningCheck: check("Which element is symbol Fe?", "کدام عنصر نماد Fe دارد؟", ["Fluorine", "Iron", "Francium"], ["فلوئور", "آهن", "فرانسیم"], 1)
  },
  {
    id: "quest-explore-3", chain: "Element Atlas", curation: "curated", difficulty: "medium", stars: 3, target: "Au", unlockAfter: "quest-explore-2",
    title: loc("Mission 3: Meet gold and read the whole shell", "مأموریت ۳: طلا را بشناس و لایه‌ها را بخوان"),
    story: loc("Ancient jewellery still shines because gold barely reacts. Find it.", "جواهرات باستانی هنوز می‌درخشند چون طلا تقریباً واکنش نمی‌دهد. پیدایش کن."),
    summary: loc("Find gold (Au), read its electron shells and oxidation states.", "طلا (Au) را پیدا کن، لایه‌های الکترونی و حالت‌های اکسایشش را بخوان."),
    goal: loc("Say why gold is used in jewellery using one property from the card.", "با یک خاصیت کارت بگو چرا طلا در جواهرسازی استفاده می‌شود."),
    reward: loc("Gold badge — element atlas complete.", "نشان طلا — اطلس عناصر کامل شد."),
    steps: [
      step("s1", loc("Open gold", "طلا را باز کن"), loc("Search Au and open its card.", "Au را جستجو کن و کارتش را باز کن."), loc("Gold is in period 6, group 11.", "طلا در تناوب ۶ و گروه ۱۱ است."), "explore"),
      step("s2", loc("Inspect its shell list", "فهرست لایه‌ها را ببین"), loc("Count how many electron shells gold has.", "بشمار طلا چند لایه الکترونی دارد."), loc("Read the electron shells row.", "ردیف لایه‌های الکترونی را بخوان."), "explore")
    ],
    learningCheck: check("Which noble-looking property makes gold useful in jewellery?", "کدام خاصیت طلا آن را برای جواهرسازی مناسب می‌کند؟", ["It rusts fast", "It is very reactive", "It stays shiny and unreactive"], ["سریع زنگ می‌زند", "بسیار واکنش‌گر است", "براق و کم‌واکنش می‌ماند"], 2)
  },
  // Chain 4 — States of matter
  {
    id: "quest-states-1", chain: "Phase Journey", curation: "curated", difficulty: "beginner", stars: 1, target: "water", unlockAfter: null,
    title: loc("Mission 1: Freeze and boil water", "مأموریت ۱: آب را یخ بزن و بجوشان"),
    story: loc("The States Lab chamber holds water at any temperature you choose.", "اتاقک آزمایشگاه حالت‌ها آب را در هر دمایی که انتخاب کنی نگه می‌دارد."),
    summary: loc("Move water from ice to liquid to steam using the temperature slider.", "آب را با نوار دما از یخ به مایع و بخار ببر."),
    goal: loc("Find the melting point (273 K) and boiling point (373 K) where the phase changes.", "نقطه ذوب (۲۷۳ کلوین) و نقطه جوش (۳۷۳ کلوین) را پیدا کن."),
    reward: loc("Ice badge — phase changes understood.", "نشان یخ — تغییر حالت‌ها فهمیده شد."),
    steps: [
      step("s1", loc("Freeze it", "یخ بزن"), loc("Set water temperature below 273 K and read the phase pill.", "دمای آب را زیر ۲۷۳ کلوین ببر و برچسب حالت را بخوان."), loc("Use the Guided experiment button Water: ice → water → steam.", "از دکمه آزمایش راهنما آب: یخ ← آب ← بخار استفاده کن."), "states"),
      step("s2", loc("Boil it", "بجوشان"), loc("Raise temperature above 373 K and watch the particles spread out.", "دما را بالای ۳۷۳ کلوین ببر و پخش شدن ذرات را ببین."), loc("The phase pill changes to gas.", "برچسب حالت به گاز تغییر می‌کند."), "states")
    ],
    learningCheck: check("At 298 K, what phase is water at 1 atm?", "در ۲۹۸ کلوین، آب در فشار ۱ اتمسفر چه حالتی دارد؟", ["Solid", "Liquid", "Gas"], ["جامد", "مایع", "گاز"], 1)
  },
  {
    id: "quest-states-2", chain: "Phase Journey", curation: "curated", difficulty: "easy", stars: 2, target: "gas-laws", unlockAfter: "quest-states-1",
    title: loc("Mission 2: Squeeze a gas, warm a gas", "مأموریت ۲: گاز را فشار بده، گرمش کن"),
    story: loc("A sealed cylinder holds a gas. What happens to its volume when you press or heat it?", "یک استوانه بسته گاز دارد. وقتی فشار بدهی یا گرمش کنی حجمش چه می‌شود؟"),
    summary: loc("Use the gas law sliders to test pressure and temperature.", "با نوارهای قانون گاز، فشار و دما را امتحان کن."),
    goal: loc("Predict the direction of volume change before moving each slider.", "قبل از حرکت هر نوار، جهت تغییر حجم را پیش‌بینی کن."),
    reward: loc("Piston badge — gas laws unlocked.", "نشان پیستون — قوانین گاز باز شد."),
    steps: [
      step("s1", loc("Increase pressure", "فشار را زیاد کن"), loc("Raise pressure while keeping moles and temperature fixed.", "با ثابت نگه داشتن مول و دما، فشار را زیاد کن."), loc("Ideal gas law: P × V = n × R × T, so V falls as P rises.", "قانون گاز ایده‌آل: P × V = n × R × T، پس با زیاد شدن P حجم کم می‌شود."), "states"),
      step("s2", loc("Heat at fixed pressure", "در فشار ثابت گرم کن"), loc("Raise temperature at fixed pressure and watch volume grow.", "در فشار ثابت دما را زیاد کن و رشد حجم را ببین."), loc("The volume number is shown under the equation.", "عدد حجم زیر معادله نمایش داده می‌شود."), "states")
    ],
    learningCheck: check("If you double the absolute temperature at fixed pressure, the gas volume…", "اگر دما را در فشار ثابت دو برابر کنی، حجم گاز…", ["Halves", "Stays exactly the same", "Doubles"], ["نصف می‌شود", "دقیقاً ثابت می‌ماند", "دو برابر می‌شود"], 2)
  },
  // Chain 5 — Free physics sandbox goals
  {
    id: "quest-sandbox-1", chain: "Particle Playground", curation: "curated", difficulty: "beginner", stars: 1, target: "H2", unlockAfter: null,
    title: loc("Mission 1: Make an H2 pair", "مأموریت ۱: یک جفت H2 بساز"),
    story: loc("Loose atoms bounce in a box. Cool them down and they start holding hands.", "اتم‌های آزاد در جعبه می‌پرند. سردشان کن تا دست هم را بگیرند."),
    summary: loc("Lower heat, add hydrogen atoms and wait for a bond.", "گرما را کم کن، هیدروژن اضافه کن و منتظر پیوند بمان."),
    goal: loc("Tick the H2 challenge in the Mini challenges panel.", "چالش H2 را در پنل چالش‌های کوچک تیک بزن."),
    reward: loc("Bond badge — toy physics success.", "نشان پیوند — موفقیت در فیزیک اسباب‌بازی."),
    steps: [
      step("s1", loc("Cool and add H", "خنک کن و H اضافه کن"), loc("Set heat near 20% and press H a few times.", "گرما را نزدیک ۲۰٪ بگذار و چند بار H را بزن."), loc("High heat breaks bonds, so cool first.", "گرمای زیاد پیوندها را می‌شکند، پس اول خنک کن."), "sandbox"),
      step("s2", loc("Watch the challenge", "چالش را ببین"), loc("Wait until H2 shows a check mark in the challenges list.", "صبر کن تا H2 در فهرست چالش‌ها تیک بخورد."), loc("Play or resume the simulation so particles can move.", "شبیه‌سازی را اجرا یا ادامه بده تا ذرات حرکت کنند."), "sandbox")
    ],
    learningCheck: check("Why do cold particles bond more easily here?", "چرا ذرات سرد اینجا راحت‌تر پیوند می‌خورند؟", ["They move slower and stay close", "They disappear", "Heat adds glue"], ["آهسته‌تر حرکت می‌کنند و نزدیک می‌مانند", "ناپدید می‌شوند", "گرما چسب اضافه می‌کند"], 0)
  },
  {
    id: "quest-sandbox-2", chain: "Particle Playground", curation: "curated", difficulty: "easy", stars: 2, target: "salt", unlockAfter: "quest-sandbox-1",
    title: loc("Mission 2: Pair sodium with chlorine", "مأموریت ۲: سدیم و کلر را جفت کن"),
    story: loc("Table salt is made of sodium and chlorine ions holding tightly together.", "نمک خوراکی از یون‌های سدیم و کلر تشکیل شده که محکم کنار هم می‌مانند."),
    summary: loc("Add Na and Cl atoms and let them bond.", "اتم‌های Na و Cl اضافه کن و بگذار پیوند بخورند."),
    goal: loc("Tick the salt challenge in the Mini challenges panel.", "چالش نمک را در پنل چالش‌های کوچک تیک بزن."),
    reward: loc("Crystal badge — ionic attraction spotted.", "نشان بلور — جاذبه یونی دیده شد."),
    steps: [
      step("s1", loc("Add Na and Cl", "Na و Cl اضافه کن"), loc("Press Na and Cl in Add atom, with heat below 50%.", "در افزودن اتم Na و Cl را با گرمای زیر ۵۰٪ بزن."), loc("Reset first if the box is too crowded.", "اگر جعبه شلوغ است اول بازنشانی کن."), "sandbox"),
      step("s2", loc("Check the goal", "هدف را بررسی کن"), loc("Look for a check mark next to the salt challenge.", "دنبال تیک کنار چالش نمک بگرد."), loc("The simulation must be running (not paused).", "شبیه‌سازی باید در حال اجرا باشد (متوقف نباشد)."), "sandbox")
    ],
    learningCheck: check("What kind of attraction holds Na and Cl together in salt?", "چه نوع جاذبه‌ای سدیم و کلر را در نمک کنار هم نگه می‌دارد؟", ["Ionic attraction between charges", "Gravity", "Magnetism only"], ["جاذبه یونی بین بارها", "گرانش", "فقط مغناطیس"], 0)
  },
  {
    id: "quest-sandbox-3", chain: "Particle Playground", curation: "curated", difficulty: "medium", stars: 3, target: "cold", unlockAfter: "quest-sandbox-2",
    title: loc("Mission 3: Grow a cold crystal network", "مأموریت ۳: شبکه بلوری سرد بساز"),
    story: loc("Cool enough atoms together and they lock into a little network.", "اتم‌های کافی را کنار هم سرد کن تا شبکه کوچکی بسازند."),
    summary: loc("Cool below 30% heat and build at least 7 bonds.", "گرما را زیر ۳۰٪ ببر و حداقل ۷ پیوند بساز."),
    goal: loc("Tick the cold crystal challenge.", "چالش بلور سرد را تیک بزن."),
    reward: loc("Lattice badge — Particle Playground complete.", "نشان شبکه — میدان بازی ذرات کامل شد."),
    steps: [
      step("s1", loc("Cool and fill the box", "خنک کن و جعبه را پر کن"), loc("Slide heat below 30% and add C, O or N atoms if needed.", "گرما را زیر ۳۰٪ ببر و در صورت نیاز اتم‌های C، O یا N اضافه کن."), loc("Pause if you want to inspect bonds, then resume.", "اگر می‌خواهی پیوندها را ببینی متوقف کن، سپس ادامه بده."), "sandbox"),
      step("s2", loc("Reach 7 bonds", "به ۷ پیوند برس"), loc("Watch the bond counter until it reaches 7 or more.", "شمارنده پیوندها را تا رسیدن به ۷ یا بیشتر ببین."), loc("Reset gives a fresh 54-particle box if needed.", "در صورت نیاز بازنشانی جعبه تازه ۵۴ ذره‌ای می‌دهد."), "sandbox")
    ],
    learningCheck: check("As heat rises in the sandbox, bonds tend to…", "با زیاد شدن گرما در جعبه، پیوندها معمولاً…", ["Form more", "Break apart", "Turn into light"], ["بیشتر تشکیل می‌شوند", "پاره می‌شوند", "به نور تبدیل می‌شوند"], 1)
  },
  // Chain 6 — Quiz & learn checks
  {
    id: "quest-quiz-1", chain: "Knowledge Check", curation: "curated", difficulty: "beginner", stars: 1, target: "flashcards", unlockAfter: null,
    title: loc("Mission 1: Three flashcards without fear", "مأموریت ۱: سه کارت بدون ترس"),
    story: loc("Practice makes memory stick. There is no penalty for a wrong guess here.", "تمرین حافظه را ماندگار می‌کند. اینجا حدس اشتباه جریمه ندارد."),
    summary: loc("Reveal the answer on three flashcards and rate yourself honestly.", "پاسخ سه کارت را ببین و صادقانه خودت را ارزیابی کن."),
    goal: loc("Use I knew it or Review again — both are progress.", "از «می‌دانستم» یا «مرور دوباره» استفاده کن — هر دو پیشرفت‌اند."),
    reward: loc("Memory badge — daily practice habit started.", "نشان حافظه — عادت تمرین روزانه شروع شد."),
    steps: [
      step("s1", loc("Open flashcards", "کارت‌ها را باز کن"), loc("Stay on the Flashcards tab and press Reveal answer.", "در زبانه کارت‌های آموزشی بمان و نمایش پاسخ را بزن."), loc("Read the explanation line after revealing.", "بعد از نمایش، خط توضیح را بخوان."), "quiz"),
      step("s2", loc("Repeat three times", "سه بار تکرار کن"), loc("Rate three cards and notice your all-time practice count grow.", "سه کارت را ارزیابی کن و رشد شمار تمرین کل را ببین."), loc("The All-time practice card is above the tabs.", "کارت تمرین کل بالای زبانه‌هاست."), "quiz")
    ],
    learningCheck: check("What does the streak counter measure?", "شمارنده زنجیره چه چیزی را اندازه می‌گیرد؟", ["Answers in a row that are correct", "Minutes spent", "Number of elements"], ["پاسخ‌های درست پشت سر هم", "دقیقه‌های صرف‌شده", "تعداد عناصر"], 0)
  },
  {
    id: "quest-quiz-2", chain: "Knowledge Check", curation: "curated", difficulty: "easy", stars: 2, target: "balance", unlockAfter: "quest-quiz-1",
    title: loc("Mission 2: Balance the equation", "مأموریت ۲: معادله را موازنه کن"),
    story: loc("Atoms are never created or destroyed in a reaction. Count them on both sides.", "در واکنش اتم‌ها نه ساخته می‌شوند نه نابود. دو طرف را بشمار."),
    summary: loc("Answer one balance question in the Quiz tab.", "در زبانه آزمون به یک سؤال موازنه پاسخ بده."),
    goal: loc("Check that each element has the same count on both sides before choosing.", "قبل از انتخاب، برابر بودن شمار هر عنصر دو طرف را بررسی کن."),
    reward: loc("Balance badge — conservation of mass applied.", "نشان موازنه — پایستگی جرم به کار رفت."),
    steps: [
      step("s1", loc("Switch to Quiz", "به آزمون برو"), loc("Open the Quiz tab and press answer on the first question (or wait for a balance question).", "زبانه آزمون را باز کن و به سؤال اول پاسخ بده (یا منتظر سؤال موازنه بمان)."), loc("Explanations appear after every answer.", "بعد از هر پاسخ توضیح نمایش داده می‌شود."), "quiz"),
      step("s2", loc("Read why", "دلیل را بخوان"), loc("Read the explanation and try one more question.", "توضیح را بخوان و یک سؤال دیگر امتحان کن."), loc("Difficulty adapts to your streak and recent mistakes.", "سختی با زنجیره و اشتباه‌های اخیرت تنظیم می‌شود."), "quiz")
    ],
    learningCheck: check("In a balanced equation, the number of each element's atoms is…", "در یک معادله موازنه‌شده، تعداد اتم‌های هر عنصر…", ["Different on each side", "Equal on both sides", "Only counted on the left"], ["در دو طرف متفاوت است", "در دو طرف برابر است", "فقط سمت چپ شمرده می‌شود"], 1)
  },
  {
    id: "quest-react-4", chain: "Reaction Detective", curation: "curated", difficulty: "hard", stars: 3, target: "H2O", unlockAfter: "quest-react-3",
    title: loc("Mission 4: Split water with electricity", "مأموریت ۴: آب را با برق بشکن"),
    story: loc("Two electrodes dip into water and tiny bubbles rise on both sides. Where do the bubbles come from?", "دو الکترود در آب فرو رفته‌اند و حباب‌های ریز از دو طرف بالا می‌آیند. این حباب‌ها از کجا می‌آیند؟"),
    summary: loc("Mix pure water alone in the Reactions Lab and watch electrolysis.", "در آزمایشگاه واکنش فقط آب خالص را مخلوط کن و الکترولیز را ببین."),
    goal: loc("Read the balanced equation 2H2O → 2H2 + O2 and notice the 2 : 1 gas ratio.", "معادله موازنه‌شده 2H2O → 2H2 + O2 را بخوان و نسبت گاز ۲ به ۱ را ببین."),
    reward: loc("Electrode badge — electrochemistry unlocked.", "نشان الکترود — الکتروشیمی باز شد."),
    steps: [
      step("s1", loc("Pick water alone", "فقط آب را انتخاب کن"), loc("Choose H2O in Flask A and leave Flask B as None (single substance).", "در ارلن A آب (H2O) را انتخاب کن و ارلن B را روی «هیچ‌کدام» بگذار."), loc("Electrolysis needs electricity, shown in the conditions line.", "الکترولیز به برق نیاز دارد که در خط شرایط نوشته شده."), "react"),
      step("s2", loc("Compare the gases", "گازها را مقایسه کن"), loc("Read the observations and explain why there is twice as much hydrogen as oxygen.", "مشاهدات را بخوان و توضیح بده چرا هیدروژن دو برابر اکسیژن است."), loc("Count H and O atoms in the balanced equation.", "اتم‌های H و O را در معادله موازنه‌شده بشمار."), "react")
    ],
    learningCheck: check("In the electrolysis of water, which gas forms in larger amount (twice as much)?", "در الکترولیز آب، کدام گاز به مقدار بیشتر (دو برابر) تشکیل می‌شود؟", ["Oxygen", "Hydrogen", "Both equal"], ["اکسیژن", "هیدروژن", "هر دو برابر"], 1)
  },
  {
    id: "quest-states-3", chain: "Phase Journey", curation: "curated", difficulty: "medium", stars: 3, target: "helium", unlockAfter: "quest-states-2",
    title: loc("Mission 3: Chill helium toward absolute zero", "مأموریت ۳: سرد کردن هلیوم تا نزدیک صفر مطلق"),
    story: loc("Helium stays a gas at room temperature and only turns liquid near absolute zero. Take it there safely in the chamber.", "هلیوم در دمای اتاق گاز است و فقط نزدیک صفر مطلق مایع می‌شود. در اتاقک ایمن آن را به آن‌جا ببر."),
    summary: loc("Use the Guided experiment chill helium preset and watch the gas law readout.", "از آزمایش راهنمای سرد کردن هلیوم استفاده کن و عدد قانون گاز را ببین."),
    goal: loc("Observe the phase at ~2 K and explain how volume changes with temperature at fixed pressure.", "حالت را در حدود ۲ کلوین ببین و توضیح بده حجم در فشار ثابت چطور با دما عوض می‌شود."),
    reward: loc("Cryo badge — gas laws and extreme phases understood.", "نشان سرما — قوانین گاز و حالت‌های حدی فهمیده شد."),
    steps: [
      step("s1", loc("Chill helium", "هلیوم را سرد کن"), loc("Press the preset Chill helium near absolute zero in the States Lab.", "در آزمایشگاه حالت‌ها دکمه پیش‌فرض سرد کردن هلیوم را بزن."), loc("The preset sets helium near 2 K at 1 atm.", "این پیش‌فرض هلیوم را نزدیک ۲ کلوین در ۱ اتمسفر می‌گذارد."), "states"),
      step("s2", loc("Watch the volume", "حجم را ببین"), loc("Compare the volume readout at 2 K with room temperature 298 K.", "عدد حجم را در ۲ کلوین با دمای اتاق ۲۹۸ کلوین مقایسه کن."), loc("At constant pressure V is proportional to T, so cooling shrinks the volume.", "در فشار ثابت V با T متناسب است، پس سرد شدن حجم را کم می‌کند."), "states")
    ],
    learningCheck: check("Cooling a gas at fixed pressure makes its volume…", "سرد کردن گاز در فشار ثابت حجمش را…", ["Shrink", "Grow", "Stay fixed"], ["کم می‌کند", "زیاد می‌کند", "ثابت نگه می‌دارد"], 0)
  }
];
export const experiments: ExperimentData[] = MISSIONS;
export function experimentById(id: string): ExperimentData | undefined { return MISSIONS.find((item) => item.id === id); }
export function experimentCategories(): string[] { return ["build", "react", "explore", "states", "sandbox", "quiz"]; }
export function experimentChains(): string[] { return Array.from(new Set(MISSIONS.map((item) => item.chain ?? "Other"))); }
