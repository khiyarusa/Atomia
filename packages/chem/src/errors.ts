export interface BilingualMessage { en: string; fa: string; }
interface Rule { pattern: RegExp; en: string; fa: string; }
const RULES: Rule[] = [
  { pattern: /already bonded/i, en: "Those two atoms are already bonded — pick another pair.", fa: "این دو اتم از قبل پیوند خورده‌اند — یک جفت دیگر انتخاب کن." },
  { pattern: /itself|same atom/i, en: "An atom cannot bond with itself — choose two different atoms.", fa: "یک اتم نمی‌تواند با خودش پیوند بخورد — دو اتم متفاوت انتخاب کن." },
  { pattern: /missing atom/i, en: "That bond points to an atom that is not there anymore.", fa: "آن پیوند به اتمی اشاره می‌کند که دیگر وجود ندارد." },
  { pattern: /no bond to change/i, en: "There is no bond between those atoms to change.", fa: "بین این دو اتم پیوندی برای تغییر وجود ندارد." },
  { pattern: /unknown element/i, en: "That element symbol is not in our table yet.", fa: "این نماد عنصر هنوز در جدول ما نیست." },
  { pattern: /empty formula/i, en: "Type a formula first, like H2O.", fa: "اول یک فرمول بنویس، مثل H2O." },
  { pattern: /parenthesis/i, en: "The brackets in the formula do not match.", fa: "پرانتزهای فرمول با هم جور نیستند." },
  { pattern: /subscript|positive/i, en: "Subscript numbers in a formula must be 1 or more.", fa: "عدد زیرنویس در فرمول باید ۱ یا بیشتر باشد." },
  { pattern: /unexpected character|whole formula/i, en: "That formula has a character we could not read.", fa: "این فرمول یک نویسه ناخوانا دارد." },
  { pattern: /cannot be balanced|positive coefficients/i, en: "These substances cannot make a balanced reaction — check the formulas.", fa: "این مواد واکنش موازنه‌شده نمی‌سازند — فرمول‌ها را بررسی کن." },
  { pattern: /same set|same reactants/i, en: "Reactants and products must be different substances.", fa: "واکنش‌دهنده‌ها و فرآورده‌ها باید مواد متفاوتی باشند." },
  { pattern: /volume must be greater/i, en: "Volume must be greater than zero.", fa: "حجم باید بزرگ‌تر از صفر باشد." },
  { pattern: /pressure must be greater/i, en: "Pressure must be greater than zero.", fa: "فشار باید بزرگ‌تر از صفر باشد." },
  { pattern: /temperature must be greater|cannot be negative/i, en: "Temperature and amounts must be zero or positive.", fa: "دما و مقدارها باید صفر یا مثبت باشند." },
  { pattern: /moles must be greater/i, en: "Amount must be greater than zero.", fa: "مقدار باید بزرگ‌تر از صفر باشد." },
  { pattern: /yield/i, en: "Yield must be between 1 and 100 percent.", fa: "بازده باید بین ۱ تا ۱۰۰ درصد باشد." },
  { pattern: /unclosed bracket|unsupported bracket/i, en: "The structure notation has an unclosed or unsupported bracket.", fa: "نماد ساختار یک کروشه بسته‌نشده یا پشتیبانی‌نشده دارد." }
];
export function humanizeMessage(error: unknown): BilingualMessage {
  const raw = error instanceof Error ? error.message : String(error ?? "");
  for (const rule of RULES) { if (rule.pattern.test(raw)) return { en: rule.en, fa: rule.fa }; }
  return { en: "Something went wrong — please try again.", fa: "مشکلی پیش آمد — لطفاً دوباره امتحان کن." };
}
export function humanizeError(error: unknown, lang: "en" | "fa" = "en"): string { return humanizeMessage(error)[lang]; }
