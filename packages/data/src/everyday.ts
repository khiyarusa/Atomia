import type { LocalizedText } from "./index";

/** Stage 65 — everyday bridges: where each curated compound shows up in ordinary life. */
export interface EverydayBridge {
  compoundId: string;
  where: LocalizedText;
  example: LocalizedText;
}

const loc = (en: string, fa: string): LocalizedText => ({ en, fa });

export const everydayBridges: EverydayBridge[] = [
  { compoundId: "water", where: loc("Every glass of drinking water, rain and tears", "هر لیوان آب آشامیدنی، باران و اشک"),
    example: loc("Build H₂O, then run a mission about water states.", "H₂O را بساز، بعد مأموریت حالت‌های آب را اجرا کن.") },
  { compoundId: "sodium-chloride", where: loc("Table salt and the salt in seawater", "نمک سفره و نمک آب دریا"),
    example: loc("In the sandbox, let Na and Cl bond into salt.", "در جعبه آزاد، بگذار Na و Cl به هم پیوند بخورند و نمک بسازند.") },
  { compoundId: "carbon-dioxide", where: loc("Fizzy drinks, baking bread and exhaled breath", "نوشابه گازدار، نان پختن و بازدم"),
    example: loc("Build CO₂ and compare it with water.", "CO₂ را بساز و با آب مقایسه کن.") },
  { compoundId: "glucose", where: loc("Fruit, honey and the sugar your cells burn for energy", "میوه، عسل و قندی که سلول‌ها برای انرژی می‌سوزانند"),
    example: loc("React glucose in the Reactions Lab to see respiration and fermentation.", "گلوکز را در آزمایشگاه واکنش ببین تا تنفس و تخمیر را ببینی.") },
  { compoundId: "baking-soda", where: loc("Baking, pancakes and the kitchen volcano", "شیرینی‌پزی، پنکیک و آتشفشان آشپزخانه"),
    example: loc("Mix baking soda with vinegar in Reactions Lab.", "جوش شیرین را با سرکه در آزمایشگاه واکنش مخلوط کن.") },
  { compoundId: "acetic-acid", where: loc("Vinegar and salad dressing", "سرکه و سس سالاد"),
    example: loc("Try acetic acid + baking soda in Reactions Lab.", "استیک اسید + جوش شیرین را امتحان کن.") },
  { compoundId: "iron-iii-oxide", where: loc("Rust on an old bicycle or gate", "زنگ روی دوچرخه یا دروازه قدیمی"),
    example: loc("Run the iron oxidation reaction and watch heat glow.", "واکنش اکسایش آهن را اجرا کن و درخشش گرما را ببین.") },
  { compoundId: "ethanol", where: loc("Hand sanitiser, some fuels and fermented drinks", "ژل ضدعفونی، برخی سوخت‌ها و نوشیدنی‌های تخمیری"),
    example: loc("Try the ethanol combustion reaction and boiling preset.", "سوختن اتانول و پیش‌تنظیم جوشش را امتحان کن.") },
  { compoundId: "hydrogen-peroxide", where: loc("First-aid bottles and hair bleach (dilute)", "بطری کمک‌های اولیه و سفیدکننده مو (رقیق)"),
    example: loc("Watch it decompose into water and oxygen.", "ببین چطور به آب و اکسیژن تجزیه می‌شود.") },
  { compoundId: "calcium-carbonate", where: loc("Chalk, egg shells and marble", "گچ، پوسته تخم‌مرغ و سنگ مرمر"),
    example: loc("Try marble chips in acid to see fizzing CO₂.", "خرده سنگ مرمر را در اسید امتحان کن تا فوران CO₂ را ببینی.") },
  { compoundId: "caffeine", where: loc("Coffee, tea and cola", "قهوه، چای و نوشابه"),
    example: loc("Open Caffeine in Builder or the Gallery showcase.", "کافئین را در مولکول‌ساز یا نمایشگاه گالری باز کن.") },
  { compoundId: "aspirin", where: loc("A common medicine cabinet tablet", "قرص رایج در جعبه دارو"),
    example: loc("Build its formula and read its honest source note.", "فرمولش را بساز و یادداشت منبع صادقانه‌اش را بخوان.") },
  { compoundId: "urea", where: loc("Fertiliser bags and urine", "کیسه‌های کود و ادرار"),
    example: loc("Compare its structure with carbon dioxide.", "ساختارش را با کربن دی‌اکسید مقایسه کن.") },
  { compoundId: "bleach", where: loc("Laundry whitening and bathroom cleaning products", "سفیدکننده لباس و محصولات تمیزکننده حمام"),
    example: loc("Read its safety card before exploring in Builder.", "قبل از کاوش در مولکول‌ساز کارت ایمنی‌اش را بخوان.") },
  { compoundId: "copper-sulfate", where: loc("Blue crystal growth kits and swimming-pool tests", "کیت‌های رشد بلور آبی و آزمایش‌های استخر"),
    example: loc("React it with zinc or iron in Reactions Lab.", "در آزمایشگاه واکنش آن را با روی یا آهن واکنش بده.") }
];

export function everydayBridgeFor(compoundId: string): EverydayBridge | undefined {
  return everydayBridges.find((bridge) => bridge.compoundId === compoundId);
}
