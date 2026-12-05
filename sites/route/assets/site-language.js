import { JA } from "./ja.js?v=2";
const storageKey = "hutoupi-language";

function savedLanguage() {
  try { return localStorage.getItem(storageKey); }
  catch { return null; }
}

const query = new URLSearchParams(location.search).get("lang");
const norm = l => l === "en" || l === "ja" ? l : "zh";
let language = norm(query === "en" || query === "zh" || query === "ja" ? query : savedLanguage());
const listeners = new Set();

export const getLanguage = () => language;
const jaRules = [
  [/^Span (\d+)$/, "第$1径間"], [/^Train (\S+)$/, "$1 列車"],
  [/^(\S+) portal$/, "$1 門型支柱区間"], [/^(\S+) station zone$/, "$1 駅区間"]
];
const NUM = /\d[\d,]*(?:\.\d+)?/g;
export const ja = en => {
  if (typeof en !== "string" || !en) return en;
  if (en in JA) return JA[en];
  const m = en.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
  if (core in JA) return m[1] + JA[core] + m[3];
  for (const [re, to] of jaRules) if (re.test(core)) return m[1] + core.replace(re, to) + m[3];
  const nums = core.match(NUM);
  if (nums) { let i = 0; const key = core.replace(NUM, () => "{" + i++ + "}");
    if (key in JA) return m[1] + JA[key].replace(/\{(\d+)\}/g, (_, k) => nums[+k]) + m[3]; }
  return en;
};
export const text = (zh, en) => language === "en" ? en : language === "ja" ? ja(en) : zh;

export function sectionUrl(path, parameters = {}) {
  const url = new URL(path, location.origin);
  for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, value);
  url.searchParams.set("lang", language);
  return url.pathname + url.search + url.hash;
}

export function onLanguageChange(listener) {
  listeners.add(listener);
}

const translations = [
  ["data-en", "textContent"],
  ["data-en-aria", "aria-label"],
  ["data-en-title", "title"],
  ["data-en-content", "content"]
].flatMap(([data, attribute]) => [...document.querySelectorAll("[" + data + "]")].map(element => ({
  element, attribute, en: element.getAttribute(data),
  zh: attribute === "textContent" ? element.textContent : element.getAttribute(attribute)
})));
const languageButtons = [...document.querySelectorAll("[data-project-lang]")];
const sectionLinks = [...document.querySelectorAll("[data-project-link]")].map(link => ({
  link, path: link.getAttribute("href")
}));

function renderLanguage() {
  document.documentElement.lang = language === "en" ? "en" : language === "ja" ? "ja" : "zh-Hant";
  for (const {element, attribute, zh, en} of translations) {
    const value = text(zh, en);
    if (attribute === "textContent") element.textContent = value;
    else element.setAttribute(attribute, value);
  }
  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.projectLang === language));
  }
  for (const {link,path} of sectionLinks) link.href = sectionUrl(path);
}

function changeLanguage(next) {
  if (next === language) return;
  language = next;
  try { localStorage.setItem(storageKey, language); localStorage.setItem("sky-lang", language); }
  catch { /* The URL carries the selection between pages even without storage. */ }
  const url = new URL(location.href);
  url.searchParams.set("lang",language);
  history.replaceState(history.state,"",url);
  renderLanguage();
  for (const listener of listeners) listener(language);
}

for (const button of languageButtons) {
  button.addEventListener("click",() => changeLanguage(button.dataset.projectLang));
}
renderLanguage();
