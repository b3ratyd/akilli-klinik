// Sayi yazimi tek yerde: bicimleyici bir kez kurulur, sonra hep o kullanilir (her cagrida yeniden kurmak telefonu yorar)
const made = new Map();
function formatter(lang, style, min, max) {
  const key = lang + style + min + max;
  if (!made.has(key)) made.set(key, new Intl.NumberFormat(lang, { style, minimumFractionDigits: min, maximumFractionDigits: max, ...(style === "currency" && { currency: "TRY" }) }));
  return made.get(key);
}
export const number = (n, lang, min = 0, max = min) => formatter(lang, "decimal", min, max).format(n);
export const percent = (n, lang, max = 0) => formatter(lang, "percent", 0, max).format(n / 100);
export const lira = (n, lang) => formatter(lang === "tr" ? "tr-TR" : "en-GB", "currency", 0, 0).format(n);
export const clock = (min) => String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(Math.floor(min % 60)).padStart(2, "0");
