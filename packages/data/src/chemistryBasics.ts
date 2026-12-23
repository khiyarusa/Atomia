import type { LocalizedText } from "./index";
const loc = (en: string, fa: string): LocalizedText => ({ en, fa });

export interface LearningCard { id: string; title: LocalizedText; body: LocalizedText; }

export const electrochemistryBasics: LearningCard[] = [
  { id: "oxidation", title: loc("Oxidation loses electrons", "اکسایش الکترون از دست می‌دهد"), body: loc("A substance gives electrons away and becomes more positive. Rusting iron and burning metals are familiar examples.", "ماده‌ای الکترون می‌دهد و مثبت‌تر می‌شود. زنگ زدن آهن و سوختن فلزها نمونه‌های آشنای آن‌اند.") },
  { id: "reduction", title: loc("Reduction gains electrons", "کاهش الکترون می‌گیرد"), body: loc("A substance takes electrons and becomes less positive. Oxidation and reduction always happen together.", "ماده‌ای الکترون می‌گیرد و مثبت‌تریش کم می‌شود. اکسایش و کاهش همیشه با هم رخ می‌دهند.") },
  { id: "cell", title: loc("A cell turns redox into electricity", "سلول الکتروشیمیایی اکسایش–کاهش را به برق تبدیل می‌کند"), body: loc("Two different metals in salt solutions can push electrons through a wire. In the classic zinc–copper cell, zinc dissolves and copper deposits.", "دو فلز مختلف در محلول‌های نمک می‌توانند الکترون‌ها را از یک سیم عبور دهند. در سلول کلاسیک روی–مس، روی حل می‌شود و مس رسوب می‌کند.") },
  { id: "anode", title: loc("Anode and cathode", "آند و کاتد"), body: loc("Oxidation happens at the anode and reduction at the cathode. In electrolysis an outside power supply drives the reaction in reverse.", "اکسایش در آند و کاهش در کاتد رخ می‌دهد. در الکترولیز یک منبع برق بیرونی واکنش را برعکس پیش می‌برد.") }
];

export interface FunctionalGroup { id: string; name: LocalizedText; pattern: string; example: LocalizedText; note: LocalizedText; }
export const organicFunctionalGroups: FunctionalGroup[] = [
  { id: "alkane", name: loc("Alkane (single bonds)", "آلکان (پیوند یگانه)"), pattern: "C–C", example: loc("Methane CH4, propane C3H8", "متان CH4، پروپان C3H8"), note: loc("Only single bonds; mostly used as fuels.", "فقط پیوند یگانه؛ بیشتر به عنوان سوخت استفاده می‌شوند.") },
  { id: "alkene", name: loc("Alkene (double bond)", "آلکن (پیوند دوگانه)"), pattern: "C=C", example: loc("Ethene C2H4", "اتن C2H4"), note: loc("Double bonds can open up to join into long plastic chains.", "پیوند دوگانه می‌تواند باز شود و زنجیره‌های بلند پلاستیکی بسازد.") },
  { id: "alkyne", name: loc("Alkyne (triple bond)", "آلکین (پیوند سه‌گانه)"), pattern: "C≡C", example: loc("Ethyne C2H2", "اتین C2H2"), note: loc("Triple bonds store a lot of energy — welding torches use ethyne.", "پیوند سه‌گانه انرژی زیادی دارد — مشعل جوشکاری از اتین استفاده می‌کند.") },
  { id: "alcohol", name: loc("Alcohol (−OH)", "الکل (−OH)"), pattern: "C–OH", example: loc("Methanol CH4O, ethanol C2H6O", "متانول CH4O، اتانول C2H6O"), note: loc("The OH group forms hydrogen bonds, raising the boiling point.", "گروه OH پیوند هیدروژنی می‌سازد و نقطه جوش را بالا می‌برد.") },
  { id: "acid", name: loc("Carboxylic acid (−COOH)", "اسید کربوکسیلیک (−COOH)"), pattern: "C(=O)OH", example: loc("Acetic acid CH3COOH, citric acid", "استیک اسید CH3COOH، سیتریک اسید"), note: loc("The COOH group releases H+ in water, making the solution acidic.", "گروه COOH در آب H+ آزاد می‌کند و محلول را اسیدی می‌سازد.") },
  { id: "amine", name: loc("Amine (−NH2)", "آمین (−NH2)"), pattern: "C–NH2", example: loc("Glycine (amino acid)", "گلیسین (آمینواسید)"), note: loc("Nitrogen with a lone pair behaves as a base in water.", "نیتروژن با جفت الکترون آزاد در آب خاصیت باز دارد.") }
];

export const periodicTrendNotes: LearningCard[] = [
  { id: "radius", title: loc("Atomic radius", "شعاع اتمی"), body: loc("Atoms get larger going down a group (more electron shells) and smaller going left to right across a period (the nucleus pulls the same shell tighter).", "اتم‌ها در یک گروه به پایین بزرگ‌تر می‌شوند (لایه‌های بیشتر) و در یک تناوب از چپ به راست کوچک‌تر می‌شوند (هسته پوسته را محکم‌تر می‌کشد).") },
  { id: "electronegativity", title: loc("Electronegativity", "الکترونگاتیوی"), body: loc("The pull of an atom on shared electrons grows left to right and falls down a group; fluorine is the strongest.", "کشش اتم روی الکترون‌های مشترک از چپ به راست زیاد و در گروه به پایین کم می‌شود؛ فلورئور قوی‌ترین است.") },
  { id: "ionization", title: loc("First ionization energy", "انرژی یونیزاسیون اول"), body: loc("Energy needed to remove the first electron. It generally rises across a period and falls down a group because outer electrons sit farther from the nucleus. Values are listed only where a reliable textbook figure is included.", "انرژی لازم برای جدا کردن اولین الکترون. معمولاً در تناوب زیاد و در گروه کم می‌شود چون الکترون‌های بیرونی از هسته دورترند. مقدارها فقط جایی نمایش داده می‌شوند که عدد کتاب مرجع مطمئن ثبت شده باشد.") },
  { id: "melting", title: loc("Melting and boiling points", "نقاط ذوب و جوش"), body: loc("Trends are bumpy because they depend on bonding type: metals and giant covalent solids melt high, while molecular gases melt low.", "روندها یکنواخت نیستند چون به نوع پیوند بستگی دارند: فلزها و جامدهای کووالانسی غول‌آسا نقطه ذوب بالا و گازهای مولکولی نقطه ذوب پایین دارند.") }
];
