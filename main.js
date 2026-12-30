var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.js
var main_exports = {};
__export(main_exports, {
  AUTO_RECHECK_MINUTES: () => AUTO_RECHECK_MINUTES,
  GRACE_DAYS: () => GRACE_DAYS,
  GRACE_MS: () => GRACE_MS,
  LICENSE_RECHECK_MS: () => LICENSE_RECHECK_MS,
  LIST_MINUTES_DESKTOP: () => LIST_MINUTES_DESKTOP,
  LIST_MINUTES_MOBILE: () => LIST_MINUTES_MOBILE,
  LIST_STORAGE_NAME: () => LIST_STORAGE_NAME,
  POLAR_BENEFIT_ID: () => POLAR_BENEFIT_ID,
  POLAR_CHECKOUT_URL: () => POLAR_CHECKOUT_URL,
  POLAR_ORGANIZATION_ID: () => POLAR_ORGANIZATION_ID,
  PRO_BUY_LABEL: () => PRO_BUY_LABEL,
  PRO_HINT_MODAL: () => PRO_HINT_MODAL,
  PRO_HINT_SIDEBAR_EMPTY: () => PRO_HINT_SIDEBAR_EMPTY,
  PRO_HINT_SIDEBAR_RESULTS: () => PRO_HINT_SIDEBAR_RESULTS,
  PRO_PRICE_LINE: () => PRO_PRICE_LINE,
  PRO_UPSELL: () => PRO_UPSELL,
  ProUpsellModal: () => ProUpsellModal,
  ProductInputModal: () => ProductInputModal,
  ProductRecallCheckSettingTab: () => ProductRecallCheckSettingTab,
  ProductResultModal: () => ProductResultModal,
  RecallResultsView: () => RecallResultsView,
  VIEW_TYPE: () => VIEW_TYPE,
  appendBuyLink: () => appendBuyLink,
  buildCallout: () => buildCallout,
  createListCache: () => createListCache,
  default: () => ProductRecallCheckPlugin,
  graceDaysLeft: () => graceDaysLeft,
  isHttpsUrl: () => isHttpsUrl,
  licenseState: () => licenseState,
  listCacheMinutes: () => listCacheMinutes,
  listStorage: () => listStorage,
  normalizeData: () => normalizeData,
  proHintLine: () => proHintLine,
  textAroundCursor: () => textAroundCursor
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// src/recall-parts.mjs
var FIRST = `
almond apple banana barley bean beef black blue bread breast brown butter cake caramel cashew cheese chest chick
chocolate cocoa coco coffee corn cow crab cran cray cream crisp cotton elder egg finger flat flax fish fruit garlic ginger
goat goose grape green ground hazel hemp honey hot huckle ice jelly king lingon lobster logan maple meat milk mint
mul mush oat oil onion oyster pan pea peanut pecan pepper pine pistachio pop poppy potato poke quinoa rasp red rice rye
salmon sea sesame sheep shell short sour soy soya spice star straw sugar sun sweet sword tea tomato vanilla
veggie wal walnut water wheat white whole yellow yogurt boysen bil dew cat cod craw gold monk mince lin rape
aero air arm baby back band base basket bath bed bicycle bird boat book bottle box cable camp candle chain child
clip coat cook cooking cross cup deck desk dish dirt dog door drawer dust fire flash floor folding foot garden gas gate
grill hack hair half hand head heat heavy high home horse house infant jack jig kick kids ladder lamp lap laser
lawn light love lounge micro mini motor mountain mouth multi night over patio pen pet play pocket pool post power pre
push race rail ride roller rope sand sauce scooter screw seat shoulder side sink ski sleep snow soft sport spot
stair steam step stock stool stop stove street stroller super swim swing table tail tooth tow toy trail travel
tread trench truck tub turbo wall wash wheel wind window wood work wrist
body dodge foos gum hover key long note paddle paint pin racquet surf volley wake whirl
ear eye fiber smart spark sweat
`.trim().split(/\s+/);
var SECOND = `
bread breads brittle burger burgers butter butters cake cakes crumb crumbs dip dips dog dogs fat flake flakes flour meal nog powder roll rolls
sauce shake shakes shell shells spread spreads starch steak steaks stick sticks syrup
bag bags board boards bottle bottles box boxes brush brushes cable cables case cases chair chairs charger chargers
cover covers holder holders lamp lamps light lights lock locks mat mats pack packs pad pads rack racks rail rails
seat seats set sets stand stands strap straps top tops
`.trim().split(/\s+/);
var NOT_THE_SAME = /* @__PURE__ */ new Set([
  "nut:butternut",
  "nut:doughnut",
  "butter:butternut",
  "wheat:buckwheat",
  "pan:pancake",
  "cup:cupcake",
  "cup:cupboard",
  "dog:hotdog",
  "ham:hamburger",
  "egg:eggshell",
  "bean:beanbag",
  "pea:peacoat",
  "bean:beanstalk",
  "dresser:hairdresser",
  "oil:oilseed",
  "corn:cornerstone",
  "ring:starring",
  "ring:tearing",
  "ring:searing",
  "car:carroll",
  "car:carrack",
  "car:carcase",
  "bar:barrack",
  "pie:poppie",
  "set:sunset",
  "milk:milkweed",
  "ham:popham",
  "rack:tamarack",
  "dish:reddish"
]);
var CODE_PREFIX = /^(?:upc|ean|gtin|ndc)(?:\s*(?:code|no\.?|number|#))?\s*[:#]?\s*(?=\d)/i;
var SEP = "[\\s\\-\\u2010-\\u2015]";
var EDGE_L = "(?<![\\p{L}\\p{N}])";
var EDGE_R = "(?![\\p{L}\\p{N}])";
var SNIPPET_PAD = 40;
var FIRST_RE = `(?:${FIRST.join("|")})`;
var SECOND_RE = `(?:${SECOND.join("|")})`;
var escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
function fold(text) {
  let out = "";
  const map = [];
  let i = 0;
  for (const ch of text) {
    const f = ch.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[\u2018\u2019\u02BC]/g, "'").toLowerCase();
    for (let k = 0; k < f.length; k += 1) map.push(i);
    out += f;
    i += ch.length;
  }
  map.push(text.length);
  return { out, map };
}
function lastWord(w) {
  const base = escapeRe(w);
  if (!/^\p{L}{3,}$/u.test(w)) return base;
  const forms = /* @__PURE__ */ new Set([w]);
  if (/[^aeiou]o$/.test(w)) forms.add(`${w}s`).add(`${w}es`);
  else if (/[^aeiou]y$/.test(w)) forms.add(`${w.slice(0, -1)}ies`);
  else if (/(?:s|x|z|ch|sh)$/.test(w)) forms.add(`${w}es`);
  else forms.add(`${w}s`);
  if (w.length >= 5 && w.endsWith("ies")) forms.add(`${w.slice(0, -3)}y`);
  if (w.length >= 5 && /(?:ss|x|z|ch|sh|[^aeiou]o)es$/.test(w)) forms.add(w.slice(0, -2));
  if (w.length >= 4 && /[^sui]s$/.test(w)) forms.add(w.slice(0, -1));
  return `(?:${[...forms].sort((a, b) => b.length - a.length).map(escapeRe).join("|")})(?:'s)?`;
}
function codeDigits(keyword) {
  const bare = keyword.replace(CODE_PREFIX, "");
  if (!/^[\d\s\-\u2010-\u2015]+$/.test(bare)) return null;
  const digits = bare.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 14) return null;
  const core2 = digits.replace(/^0+/, "");
  return core2.length >= 6 ? core2 : null;
}
function compoundRe(words2, last) {
  if (![...words2, last].every((w) => /^\p{L}{3,}$/u.test(w))) return null;
  const tail = lastWord(last);
  const src = words2.length ? words2.map(escapeRe).join("") + tail : `(?:${FIRST_RE}${tail}|${tail}${SECOND_RE}(?:'s)?)`;
  return new RegExp(`${EDGE_L}${src}${EDGE_R}`, "gu");
}
function isDifferentThing(folded, found) {
  const singular = (w) => w.replace(/'s$/, "").replace(/s$/, "");
  return NOT_THE_SAME.has(`${singular(folded)}:${singular(found)}`);
}
function shortUpcRe(core2) {
  if (core2.length > 12 || core2.length < 9) return null;
  const d = core2.padStart(12, "0");
  const sum = [...d].reduce((t, c, i) => t + Number(c) * (i % 2 === 0 ? 3 : 1), 0);
  if (sum % 10 !== 0) return null;
  const forms = [d.slice(0, 11), d.slice(1), d.slice(1, 11)].map((f) => [...f].join(`${SEP}{0,2}`));
  return new RegExp(`(?<!\\p{N})(?<!(?<!\\p{N})\\p{N}${SEP})(?:${forms.join("|")})(?!\\p{N})(?!${SEP}\\p{N}(?!\\p{N}))`, "gu");
}
function compileKeywords(keywords, matchMode = "word") {
  const list6 = (Array.isArray(keywords) ? keywords : []).filter((k) => typeof k === "string" || typeof k === "number").map((k) => String(k).trim()).filter(Boolean);
  const loose = matchMode !== "exact";
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const keyword of list6) {
    const folded = fold(keyword).out;
    if (seen.has(folded)) continue;
    seen.add(folded);
    if (matchMode === "contains") {
      out.push({ keyword, type: "text", level: "possible", re: new RegExp(escapeRe(folded), "u") });
      continue;
    }
    const core2 = codeDigits(folded);
    if (core2) {
      const body = [...core2].join(`${SEP}{0,2}`);
      out.push({ keyword, type: "code", re: new RegExp(`(?<!\\p{N})(?:0${SEP}{0,2})*${body}(?!\\p{N})`, "u"), also: loose ? shortUpcRe(core2) : null, alsoType: "short-code" });
      continue;
    }
    const words2 = folded.split(/[\s\-\u2010-\u2015]+/).filter(Boolean);
    if (!words2.length) {
      out.push({ keyword, type: "text", re: new RegExp(escapeRe(folded), "u") });
      continue;
    }
    const last = words2.pop();
    const src = [...words2.map(escapeRe), lastWord(last)].join(`${SEP}+`);
    out.push({
      keyword,
      folded,
      type: "word",
      re: new RegExp(`${EDGE_L}${src}${EDGE_R}`, "u"),
      also: loose ? compoundRe(words2, last) : null,
      alsoType: "compound",
      hint: (words2[0] ?? last).slice(0, words2.length ? void 0 : Math.max(2, last.length - 3))
    });
  }
  return out;
}
function snippet(text, start, end) {
  const a = Math.max(0, start - SNIPPET_PAD);
  const b = Math.min(text.length, end + SNIPPET_PAD);
  return `${a > 0 ? "..." : ""}${text.slice(a, b).replace(/\s+/g, " ").trim()}${b < text.length ? "..." : ""}`;
}
function findIn(c, out) {
  const m = c.re.exec(out);
  if (m) return { m, type: c.type, level: c.level ?? "exact" };
  if (!c.also || c.hint && !out.includes(c.hint)) return null;
  for (const p of out.matchAll(c.also)) {
    if (c.alsoType === "compound" && isDifferentThing(c.folded, p[0])) continue;
    return { m: p, type: c.alsoType, level: "possible" };
  }
  return null;
}
function matchFields(compiled, fields) {
  const byKey = /* @__PURE__ */ new Map();
  if (compiled.length) {
    for (const [field, value] of fields) {
      if (value === null || value === void 0 || value === "") continue;
      const text = String(value);
      const { out, map } = fold(text);
      for (const c of compiled) {
        const key = `${c.keyword}\0${field}`;
        const old = byKey.get(key);
        if (old?.level === "exact") continue;
        const hit2 = findIn(c, out);
        if (!hit2 || old && hit2.level !== "exact") continue;
        const start = map[hit2.m.index];
        const end = map[hit2.m.index + hit2.m[0].length];
        byKey.set(key, {
          keyword: c.keyword,
          level: hit2.level,
          type: hit2.type,
          field,
          matchedText: text.slice(start, end),
          snippet: snippet(text, start, end)
        });
      }
    }
  }
  const reasons = [...byKey.values()];
  const hit = new Set(reasons.map((r) => r.keyword));
  return {
    matchedKeywords: compiled.map((c) => c.keyword).filter((k) => hit.has(k)),
    // null when no keywords were given
    matchLevel: !reasons.length ? null : reasons.some((r) => r.level === "exact") ? "exact" : "possible",
    matchReasons: reasons
  };
}
function link(url) {
  const s = String(url ?? "").trim().replace(/^(https?):\/+/i, "$1://");
  return /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(s) ? s : null;
}
var words = (v) => [...new Set((String(v ?? "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).map((w) => w.replace(/s$/, "")))];
var COMMON = /* @__PURE__ */ new Set(["and", "the", "with", "for", "set", "kid", "children", "girl", "boy", "brand"]);
function foreignTitle(r) {
  let last = String(r.URL ?? "").split("/").pop();
  try {
    last = decodeURIComponent(last);
  } catch {
  }
  const address = new Set(words(last).filter((w) => /\p{L}/u.test(w)));
  const subject = words(String(r.Title ?? "").split(/ due to /i)[0]).slice(0, 8);
  if (address.size < 3 || !subject.length) return false;
  if (subject.filter((w) => address.has(w)).length / subject.length >= 0.3) return false;
  const title = new Set(words(r.Title));
  return !(r.Products ?? []).some((p) => words(p.Name).some((w) => !COMMON.has(w) && title.has(w)));
}
var levelOf = (reasons) => !reasons.length ? null : reasons.some((r) => r.level === "exact") ? "exact" : "possible";
function addNames(found, compiled, fields) {
  const have = new Set(found.matchedKeywords);
  const more = matchFields(compiled.filter((c) => !have.has(c.keyword)), fields);
  if (!more.matchReasons.length) return found;
  for (const k of more.matchedKeywords) have.add(k);
  const matchReasons = [...found.matchReasons, ...more.matchReasons.map((r) => ({ ...r, level: "possible" }))];
  return { matchedKeywords: compiled.map((c) => c.keyword).filter((k) => have.has(k)), matchLevel: levelOf(matchReasons), matchReasons };
}
var companyName = (name) => String(name ?? "").replace(/(?:,|(?<=\b(?:inc|llc|ltd|co|corp|limited|company)\.?)|(?<=\)))\s+of\s+(?!.*\sof\s)[^()]*$/i, "").trim();
var TEXT_FIELDS = /* @__PURE__ */ new Set(["description", "products.description"]);
var NOT_USED = /\b(do|does)(?:\s+not|n't)\s+(?:use|need|require)\s+(?:an?\s+|any\s+)?$/;
var NEXT = /^\s*(?:$|[.,;:!?)]|(?:or|and|nor|but)\s)/;
var IF = /\b(?:if|unless|when|whether|until)\b/;
var SUBJECT = /\b(?:they|that|which)\b/;
var INSTRUCTION = /\b(?:should|must|please|warning|caution|stop|unplug|remove|discard|dispose|return|destroy|immediately|never|always|urged|advised|consumers?|customers?|owners?|users?|parents?|caregivers?)\b/;
var fold2 = (text) => String(text).normalize("NFKD").replace(/\p{M}/gu, "").replace(/[\u2018\u2019\u02BC]/g, "'").toLowerCase();
function isNegated(text, start, end) {
  if (!NEXT.test(text.slice(end))) return false;
  const sentence = text.slice(0, start).split(/[.!?\r\n]/).at(-1);
  const m = NOT_USED.exec(sentence);
  if (!m) return false;
  const before = sentence.slice(0, m.index);
  if (IF.test(before)) return false;
  if (m[1] === "does") return true;
  const clause = before.split(/[;:()"\u201C\u201D]/).at(-1);
  return SUBJECT.test(clause) && !INSTRUCTION.test(before);
}
function softenNegated(result, compiled, fields) {
  let changed = false;
  const matchReasons = result.matchReasons.map((reason) => {
    if (reason.type !== "word" || !TEXT_FIELDS.has(reason.field)) return reason;
    const { re } = compiled.find((c) => c.keyword === reason.keyword);
    let hits = 0;
    for (const [field, value] of fields) {
      if (field !== reason.field || !value) continue;
      const text = fold2(value);
      for (const m of text.matchAll(new RegExp(re.source, "gu"))) {
        if (!isNegated(text, m.index, m.index + m[0].length)) return reason;
        hits += 1;
      }
    }
    if (!hits) return reason;
    changed = true;
    return { ...reason, level: "possible" };
  });
  if (!changed) return result;
  return { ...result, matchReasons, matchLevel: matchReasons.some((r) => r.level === "exact") ? "exact" : "possible" };
}
var DAY = 24 * 60 * 60 * 1e3;
function softenTitle(found) {
  const matchReasons = found.matchReasons.map((m) => m.field === "title" ? { ...m, level: "possible" } : m);
  return { ...found, matchReasons, matchLevel: levelOf(matchReasons) };
}
function normalize(r, compiled, { soften = false } = {}) {
  const products2 = (r.Products || []).map((p) => ({
    name: p.Name || null,
    description: p.Description || null,
    model: p.Model || null,
    type: p.Type || null
  }));
  const upcs = (r.ProductUPCs || []).map((u) => u.UPC).filter(Boolean).map(String);
  const hazards = (r.Hazards || []).map((h) => h.Name).filter(Boolean);
  const remedies = (r.Remedies || []).map((x) => x.Name).filter(Boolean);
  const manufacturers = (r.Manufacturers || []).map((m) => m.Name).filter(Boolean);
  const retailers = (r.Retailers || []).map((x) => x.Name).filter(Boolean);
  const importers = (r.Importers || []).map((x) => x.Name).filter(Boolean);
  const distributors = (r.Distributors || []).map((x) => x.Name).filter(Boolean);
  const wrongTitle = foreignTitle(r);
  const fields = [
    ["title", r.Title],
    ...products2.flatMap((p) => [
      ["products.name", p.name],
      ["products.model", p.model],
      ["products.type", p.type],
      ["products.description", p.description]
    ]),
    ...upcs.map((u) => ["upcs", u]),
    ...manufacturers.map((m) => ["manufacturers", m]),
    ...hazards.map((h) => ["hazards", h]),
    ["description", r.Description]
  ];
  let found = matchFields(compiled, fields);
  if (soften) {
    found = softenNegated(found, compiled, fields);
    if (wrongTitle) found = softenTitle(found);
    found = addNames(found, compiled, [...importers.map((n) => ["importers", companyName(n)]), ...distributors.map((n) => ["distributors", companyName(n)])]);
  }
  const { matchedKeywords, matchLevel, matchReasons } = found;
  return {
    recallId: r.RecallID,
    recallNumber: r.RecallNumber,
    title: r.Title,
    recallDate: r.RecallDate,
    lastPublishDate: r.LastPublishDate,
    url: link(r.URL) ?? r.URL,
    description: r.Description,
    consumerContact: r.ConsumerContact || null,
    products: products2,
    upcs,
    hazards,
    remedies,
    manufacturers,
    retailers,
    matchedKeywords,
    matchLevel,
    matchReasons,
    // CPSC republishes old recalls; flag truly new ones by recall date.
    isNewRecall: Date.now() - new Date(r.RecallDate).getTime() < 90 * 24 * 60 * 60 * 1e3,
    // New fields go to the end, so that the columns of existing exports keep their order.
    importers,
    distributors,
    titleNote: wrongTitle ? "CPSC sent this record with the title of another recall. Go by products and url." : null
  };
}
var FIRST2 = `
almond apple banana barley bean beef black blue bread breast brown butter cake caramel cashew cheese chest chick
chocolate cocoa coco coffee corn cow crab cran cray cream crisp cotton elder egg finger flat flax fish fruit garlic ginger
goat goose grape green ground hazel hemp honey hot huckle ice jelly king lingon lobster logan maple meat milk mint
mul mush oat oil onion oyster pan pea peanut pecan pepper pine pistachio pop poppy potato poke quinoa rasp red rice rye
salmon sea sesame sheep shell short sour soy soya spice star straw sugar sun sweet sword tea tomato vanilla
veggie wal walnut water wheat white whole yellow yogurt boysen bil dew cat cod craw gold monk mince lin rape
aero air arm baby back band base basket bath bed bicycle bird boat book bottle box cable camp candle chain child
clip coat cook cooking cross cup deck desk dish dirt dog door drawer dust fire flash floor folding foot garden gas gate
grill hack hair half hand head heat heavy high home horse house infant jack jig kick kids ladder lamp lap laser
lawn light love lounge micro mini motor mountain mouth multi night over patio pen pet play pocket pool post power pre
push race rail ride roller rope sand sauce scooter screw seat shoulder side sink ski sleep snow soft sport spot
stair steam step stock stool stop stove street stroller super swim swing table tail tooth tow toy trail travel
tread trench truck tub turbo wall wash wheel wind window wood work wrist
body dodge foos gum hover key long note paddle paint pin racquet surf volley wake whirl
ear eye fiber smart spark sweat
`.trim().split(/\s+/);
var SECOND2 = `
bread breads brittle burger burgers butter butters cake cakes crumb crumbs dip dips dog dogs fat flake flakes flour meal nog powder roll rolls
sauce shake shakes shell shells spread spreads starch steak steaks stick sticks syrup
bag bags board boards bottle bottles box boxes brush brushes cable cables case cases chair chairs charger chargers
cover covers holder holders lamp lamps light lights lock locks mat mats pack packs pad pads rack racks rail rails
seat seats set sets stand stands strap straps top tops
`.trim().split(/\s+/);
var NOT_THE_SAME2 = /* @__PURE__ */ new Set([
  "nut:butternut",
  "nut:doughnut",
  "butter:butternut",
  "wheat:buckwheat",
  "pan:pancake",
  "cup:cupcake",
  "cup:cupboard",
  "dog:hotdog",
  "ham:hamburger",
  "egg:eggshell",
  "bean:beanbag",
  "pea:peacoat",
  "bean:beanstalk",
  "dresser:hairdresser",
  "oil:oilseed",
  "corn:cornerstone",
  "ring:starring",
  "ring:tearing",
  "ring:searing",
  "car:carroll",
  "car:carrack",
  "car:carcase",
  "bar:barrack",
  "pie:poppie",
  "set:sunset",
  "milk:milkweed",
  "ham:popham",
  "rack:tamarack",
  "dish:reddish"
]);
var SNIPPET_PAD2 = 40;
var FIRST_RE2 = `(?:${FIRST2.join("|")})`;
var SECOND_RE2 = `(?:${SECOND2.join("|")})`;
function fold3(text) {
  let out = "";
  const map = [];
  let i = 0;
  for (const ch of text) {
    const f = ch.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[\u2018\u2019\u02BC]/g, "'").toLowerCase();
    for (let k = 0; k < f.length; k += 1) map.push(i);
    out += f;
    i += ch.length;
  }
  map.push(text.length);
  return { out, map };
}
function isDifferentThing2(folded, found) {
  const singular = (w) => w.replace(/'s$/, "").replace(/s$/, "");
  return NOT_THE_SAME2.has(`${singular(folded)}:${singular(found)}`);
}
function snippet2(text, start, end) {
  const a = Math.max(0, start - SNIPPET_PAD2);
  const b = Math.min(text.length, end + SNIPPET_PAD2);
  return `${a > 0 ? "..." : ""}${text.slice(a, b).replace(/\s+/g, " ").trim()}${b < text.length ? "..." : ""}`;
}
function findIn2(c, out) {
  const m = c.re.exec(out);
  if (m) return { m, type: c.type, level: c.level ?? "exact" };
  if (!c.also || c.hint && !out.includes(c.hint)) return null;
  for (const p of out.matchAll(c.also)) {
    if (c.alsoType === "compound" && isDifferentThing2(c.folded, p[0])) continue;
    return { m: p, type: c.alsoType, level: "possible" };
  }
  return null;
}
function matchFields2(compiled, fields) {
  const byKey = /* @__PURE__ */ new Map();
  if (compiled.length) {
    for (const [field, value] of fields) {
      if (value === null || value === void 0 || value === "") continue;
      const text = String(value);
      const { out, map } = fold3(text);
      for (const c of compiled) {
        const key = `${c.keyword}\0${field}`;
        const old = byKey.get(key);
        if (old?.level === "exact") continue;
        const hit2 = findIn2(c, out);
        if (!hit2 || old && hit2.level !== "exact") continue;
        const start = map[hit2.m.index];
        const end = map[hit2.m.index + hit2.m[0].length];
        byKey.set(key, {
          keyword: c.keyword,
          level: hit2.level,
          type: hit2.type,
          field,
          matchedText: text.slice(start, end),
          snippet: snippet2(text, start, end)
        });
      }
    }
  }
  const reasons = [...byKey.values()];
  const hit = new Set(reasons.map((r) => r.keyword));
  return {
    matchedKeywords: compiled.map((c) => c.keyword).filter((k) => hit.has(k)),
    // null when no keywords were given
    matchLevel: !reasons.length ? null : reasons.some((r) => r.level === "exact") ? "exact" : "possible",
    matchReasons: reasons
  };
}
var levelOf2 = (reasons) => !reasons.length ? null : reasons.some((r) => r.level === "exact") ? "exact" : "possible";
function addNames2(found, compiled, fields) {
  const have = new Set(found.matchedKeywords);
  const more = matchFields2(compiled.filter((c) => !have.has(c.keyword)), fields);
  if (!more.matchReasons.length) return found;
  for (const k of more.matchedKeywords) have.add(k);
  const matchReasons = [...found.matchReasons, ...more.matchReasons.map((r) => ({ ...r, level: "possible" }))];
  return { matchedKeywords: compiled.map((c) => c.keyword).filter((k) => have.has(k)), matchLevel: levelOf2(matchReasons), matchReasons };
}
var isBlank = (value) => value === void 0 || value === null || String(value).trim() === "";
var sortFields = (_, value) => value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a < b ? -1 : 1)) : value;
var hasKey2 = (row, key) => !key.some((field) => isBlank(row[field]));
var rowId2 = (row, key) => hasKey2(row, key) ? JSON.stringify(key.map((field) => row[field])) : JSON.stringify(row, sortFields);
var list = (v) => Array.isArray(v) ? v : v ? [v] : [];
var LABEL_NAMES = ["brand_name", "generic_name", "substance_name", "manufacturer_name"];
function normalize2(r, category, compiled, { names = false } = {}) {
  let found = matchFields2(compiled, [
    ["productDescription", r.product_description],
    ["firm", r.recalling_firm],
    ["reasonForRecall", r.reason_for_recall],
    ["codeInfo", r.code_info],
    ["moreCodeInfo", r.more_code_info],
    // Harmonized openFDA identifiers, present on some drug records only.
    ...list(r.openfda?.upc).map((u) => ["openfda.upc", u]),
    ...list(r.openfda?.package_ndc).map((u) => ["openfda.package_ndc", u]),
    ...list(r.openfda?.product_ndc).map((u) => ["openfda.product_ndc", u])
  ]);
  if (names) found = addNames2(found, compiled, LABEL_NAMES.flatMap((f) => list(r.openfda?.[f]).map((v) => [`openfda.${f}`, v])));
  const { matchedKeywords, matchLevel, matchReasons } = found;
  return {
    category,
    recallNumber: r.recall_number,
    classification: r.classification,
    // Class I = most serious
    status: r.status,
    reportDate: r.report_date,
    recallInitiationDate: r.recall_initiation_date,
    firm: r.recalling_firm,
    productDescription: r.product_description,
    productQuantity: r.product_quantity || null,
    reasonForRecall: r.reason_for_recall,
    distributionPattern: r.distribution_pattern || null,
    codeInfo: r.code_info || null,
    moreCodeInfo: r.more_code_info || null,
    voluntaryMandated: r.voluntary_mandated || null,
    matchedKeywords,
    matchLevel,
    matchReasons
  };
}
var WORD = /\d+(?:[.,]\d+)+[\p{L}\p{N}\p{M}]*|[\p{L}\p{N}\p{M}]+(?:['\u2018\u2019\u02BC][\p{L}\p{N}\p{M}]+)*|[&+]/gu;
var JOIN = /^[\s.\-\u2010-\u2015]{0,3}$/;
var MIN = 3;
var MOST_PARTS = 6;
var SENTENCES = /* @__PURE__ */ new Set(["title", "products.name", "productDescription"]);
var FEW = 40;
var FRONT = new Set(FIRST);
var pair = (a, b) => FRONT.has(a.key) && /^\p{L}{3,}$/u.test(b.text) && /^\p{L}+$/u.test(a.text);
var squash = (s) => (/[^\x00-\x7F]/.test(s) ? plain(s) : s.toLowerCase()).replace(/[&+]/g, "and").replace(/[^\p{L}\p{N}]+/gu, "");
var marked = (w) => /[\p{Lu}\p{N}]/u.test(w) || ["&", "+", "and"].includes(w);
var plain = (s) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
var part = (w) => w === "&" || w === "+" ? "and" : plain(w).replace(/['\u2018\u2019\u02BC]/g, "");
var nameParts = (text) => [...String(text ?? "").matchAll(WORD)].map((m) => ({ text: m[0], key: part(m[0]), at: m.index, end: m.index + m[0].length }));
function brandKey(brand) {
  const key = nameParts(brand).map((w) => w.key).join("");
  return key.length >= MIN && /\p{L}/u.test(key) ? key : null;
}
var initials = (text) => {
  const w = nameParts(text);
  return w.length > 1 && w.every((x) => x.key.length === 1);
};
var small = (text) => /\p{Ll}/u.test(text);
var sameWriting = (brand, text) => initials(brand) === initials(text) || !small(initials(brand) ? text : brand);
var wantedKeys = (keys) => {
  const all = new Set(keys);
  let longest = 0;
  for (const k of all) longest = Math.max(longest, k.length);
  return { all, longest, few: all.size <= FEW ? [...all].map(squash) : null };
};
function writtenBrands(fields, { all, longest, few }) {
  const found = /* @__PURE__ */ new Map();
  if (!all.size) return found;
  for (const [field, value] of fields) {
    const source = String(value ?? "");
    if (few) {
      const row = squash(source);
      if (!few.some((k) => row.includes(k))) continue;
    }
    const words2 = nameParts(source);
    for (let i = 0; i < words2.length; i += 1) {
      let key = "";
      for (let n = 0; n < MOST_PARTS && i + n < words2.length; n += 1) {
        const w = words2[i + n];
        if (n && !JOIN.test(source.slice(words2[i + n - 1].end, w.at))) break;
        if (n && SENTENCES.has(field) && !(marked(w.text) && marked(words2[i].text)) && !(n === 1 && pair(words2[i], w))) break;
        key += w.key;
        if (key === "sade" && n === 2) break;
        if (key.length > longest + 1) break;
        if (["&", "+"].includes(w.text) || ["&", "+"].includes(words2[i].text)) continue;
        if (n && (/^a$/i.test(words2[i].text) && /^\s/.test(source.slice(words2[i].end)))) break;
        if (n && w.key.length === 1 && !words2.slice(i, i + n).every((x) => x.key.length === 1)) continue;
        const owner = /['\u2018\u2019\u02BC]s$/i.test(w.text) ? key.slice(0, -1) : null;
        for (const k of [key, owner]) {
          if (!k || !all.has(k)) continue;
          const text = source.slice(words2[i].at, k === owner ? w.end - 2 : w.end);
          if (!found.has(k)) found.set(k, []);
          if (!found.get(k).some((x) => x.text === text)) found.get(k).push({ field, text });
        }
      }
    }
  }
  return found;
}
var joined = (words2) => words2.map((w) => w.key).join("");
var EDGE = /^[\s\-\u2010-\u2015|:;,/.]+|[\s\-\u2010-\u2015|:;,/(]+$/gu;
var modelLike = (s) => /\d/.test(s) && !/\s/.test(s) && s.replace(/[^\p{L}\p{N}]/gu, "").length >= 4;
function besideBrand(name, brand) {
  const key = joined(nameParts(brand));
  const words2 = nameParts(name);
  if (!key || !/\p{L}/u.test(key) || words2.length < 2) return null;
  for (let n = 1; n < words2.length; n += 1) {
    let rest = null;
    if (joined(words2.slice(0, n)) === key) rest = name.slice(words2[n - 1].end);
    else if (joined(words2.slice(-n)) === key) rest = name.slice(0, words2.at(-n).at).replace(/\s+(?:by|from)\s*$/i, "");
    if (rest === null) continue;
    rest = rest.replace(EDGE, "");
    return (/\p{L}{3}/u.test(rest) || modelLike(rest)) && !/^(?:and|the|for|with)$/i.test(rest) ? rest : null;
  }
  return null;
}
var MOST_WORDS = 6;
var MOST_FIRST = 4;
var HEAD = 160;
var REST = /\b(?:ingredients?|contains?|packaged|packed|net|upc|keep|distributed|manufactured|mfg|made)\b/i;
var JOIN2 = /^[\s.\-\u2010-\u2015&+]{0,3}$/;
var LEGAL = /[\s,]+(?:inc|incorporated|llc|l\.l\.c|ltd|limited|co|corp|corporation|company|group|holdings?|international|industries|usa|u\.s\.a|us|u\.s|\(usa\)|\(u\.s\.\)|lp|gmbh|products|brands|stores?)\.?$/i;
var list2 = (v) => Array.isArray(v) ? v : v ? [v] : [];
var EVERYDAY = new Set([...FIRST, ...`
the my our your one two three first second new old next best better good great big small little tiny mini large long short
super ultra pro plus max total all every only just simply once go get make made more daily true real pure natural nature nature's organic fresh raw
healthy health vital vitamin herbal herb quality premium classic original traditional american national general global universal
international united direct express rapid quick fast easy smart modern advanced precision unique creative original perfect ideal
golden gold silver crystal pink purple gray grey orange bright clear dark royal king queen prime top tops capital central
north south east west northern southern eastern western pacific atlantic city town country valley hill mountain lake river ocean island
spring summer autumn fall winter morning day today sunny farm farms field ranch forest woodland plant tree flower rose leaf seed seeds
food foods kitchen dining restaurant market store shop retail produce grocery bakery baking snack candy fruit vegetable nut nuts
kid kids child children family men women mens womens girl girls boy boys mom dad infant toddler pet pets animal
home house living life lifestyle comfort sensory sleep dream dreams happy joy fun game games play toys outdoor outdoors sport sports active fitness bike bikes
tool tools gear auto motor electric electronic electronics power energy light lighting solar audio video digital tech technology
care medical dental pharma pharmacy drug beauty skin body hair wellness design designs style fashion wear craft crafts supply supplies trading pack
base case chain leading residential recreational commercial professional sweet soft middle liquid wild free
`.trim().split(/\s+/)].map((w) => nameParts(w).map((x) => x.key).join("")));
var core = (name) => {
  let s = String(name ?? "").trim();
  for (let was = ""; s !== was; ) {
    was = s;
    s = s.replace(LEGAL, "").replace(/[\s,]+$/, "");
  }
  return s;
};
var firms = (names) => names.flatMap((n) => companyName(n).split(/\s*\b(?:dba|d\/b\/a)\b:?\s*/i)).map(core).filter(Boolean);
var head = (text) => {
  const s = String(text ?? "").slice(0, HEAD);
  const m = REST.exec(s);
  return m && m.index > 0 ? s.slice(0, m.index) : s;
};
var always = () => true;
var beforeRecalls = (tail) => /^(?:[\s,]+(?:inc|llc|ltd|co|corp|usa|us)\.?)*\s+(?:Recalls?|Expands|Reannounces)\b/i.test(tail);
var asBrand = (tail) => /^\s*(?:[\u00AE\u2122]|\(R\)|brand\b)/i.test(tail);
function starts(source, r) {
  if (source === "consumer") {
    const title = foreignTitle(r) ? "" : String(r.Title ?? "");
    const after = /\bRecalls?\b(?:\s+(?:of|to\s+\w+|over|about|more|than|certain|some|one|two|\w*illion|[\d,.]+))*\s+/i.exec(title);
    return [
      { text: title, own: beforeRecalls },
      ...[after ? title.slice(after.index + after[0].length) : "", ...(r.Products ?? []).map((p) => p.Name)].map((text2) => ({ text: text2, own: always })),
      ...firms(["Manufacturers", "Importers", "Distributors"].flatMap((k) => (r[k] ?? []).map((m) => m.Name))).map((text2) => ({ text: text2, firm: true, own: always }))
    ];
  }
  const text = String(r.product_description ?? "");
  const own = /\bbrand\s*(?:name)?\s*:\s*/i.exec(text);
  return [
    { text, own: asBrand },
    { text: own ? text.slice(own.index + own[0].length) : "", own: always },
    ...list2(r.openfda?.brand_name).map((t) => ({ text: t, own: always })),
    ...firms([r.recalling_firm, ...list2(r.openfda?.manufacturer_name)]).map((t) => ({ text: t, firm: true, own: always }))
  ];
}
var products = (source, r) => source === "consumer" ? [...foreignTitle(r) ? [] : [["title", r.Title]], ...(r.Products ?? []).flatMap((p) => [["products.name", p.Name], ["products.type", p.Type]])] : [["productDescription", head(r.product_description)]];
var isProduct = (rest) => (/\p{L}{3}/u.test(rest) || modelLike(rest)) && !/^(?:and|the|for|with)$/i.test(rest);
var wordsOf = (name) => {
  const w = String(name ?? "").split(/\s+/).filter(Boolean);
  return w.length > MOST_WORDS ? [] : w;
};
var keyOf = (text) => nameParts(text).map((w) => w.key).join("");
function cuts(name) {
  const words2 = wordsOf(name);
  const out = [];
  for (let n = 1; n < words2.length && n <= MOST_FIRST; n += 1) {
    const first = words2.slice(0, n).join(" ");
    const rest = words2.slice(n).join(" ");
    const key = keyOf(first);
    if (key.length < 2 || !/\p{L}/u.test(key) || !isProduct(rest)) continue;
    out.push({ first, rest, key });
  }
  return out;
}
function lastCuts(name) {
  const words2 = wordsOf(name);
  const out = [];
  for (let n = 1; n < words2.length && n <= MOST_FIRST; n += 1) {
    if (/^[-\u2010-\u2015|:;/]+$/.test(words2.at(-n))) break;
    const first = words2.slice(-n).join(" ");
    const rest = words2.slice(0, -n).join(" ").replace(/\s+(?:by|from)$/i, "").replace(/[\s,;:|/\-\u2010-\u2015]+$/u, "");
    const key = keyOf(first);
    if (key.length < 3 || !/\p{L}/u.test(key) || !isProduct(rest) || /^(?:by|from|and|or|for|with|of|in)\b/i.test(first) || nameParts(first).every((w) => EVERYDAY.has(w.key))) continue;
    out.push({ first, rest, key, last: true });
  }
  return out;
}
function firstWords(source, raws, keys) {
  const found = /* @__PURE__ */ new Map();
  if (!keys.size) return found;
  raws.forEach((r, n) => {
    for (const { text, firm, own } of starts(source, r)) {
      const words2 = nameParts(String(text ?? "").slice(0, 120)).slice(0, MOST_FIRST + 2);
      let key = "";
      for (let i = 0; i < words2.length; i += 1) {
        if (i && !JOIN2.test(text.slice(words2[i - 1].end, words2[i].at))) break;
        key += words2[i].key;
        const owner = /['\u2018\u2019\u02BC]s$/i.test(words2[i].text) ? key.slice(0, -1) : null;
        for (const k of [key, owner]) {
          if (!k || !keys.has(k)) continue;
          const written = text.slice(words2[0].at, k === owner ? words2[i].end - 2 : words2[i].end);
          if (k.length === 2 && /\p{Ll}/u.test(written)) continue;
          if (firm && i < words2.length - 1 && words2.slice(0, i + 1).every((w) => EVERYDAY.has(w.key))) continue;
          if (!found.has(k)) found.set(k, /* @__PURE__ */ new Map());
          const ways = found.get(k).get(n) ?? [];
          const alone = Boolean(own?.(text.slice(words2[i].end)));
          const same = ways.find((w) => w.text === written);
          if (same) same.own ||= alone;
          else found.get(k).set(n, [...ways, { text: written, own: alone }]);
        }
      }
    }
  });
  return found;
}
function namesRest(source, raw, compiled, wanted, rest) {
  const fields = products(source, raw);
  if (source === "consumer" && modelLike(rest)) fields.push(...(raw.Products ?? []).map((p) => ["products.model", p.Model]), ["description", raw.Description]);
  const all = matchFields(compiled, fields).matchReasons.filter((r) => r.level === "exact" || /[\s-]/.test(rest));
  const hit = all.find((r) => r.level === "exact") ?? all[0];
  if (hit) return { field: hit.field, text: hit.matchedText, given: true };
  for (const ways of writtenBrands(fields, wanted).values()) for (const w of ways) if (sameWriting(rest, w.text)) return { ...w, given: false };
  return null;
}
var FORMS = [
  ["sadecv", "sa"],
  ["incorporated", "inc"],
  ["corporation", "corp"],
  ["company", "co"],
  ["limited", "ltd"],
  ["private", "pvt"],
  ["gmbh", "gmbh"],
  ["corp", "corp"],
  ["inc", "inc"],
  ["llc", "llc"],
  ["llp", "llp"],
  ["ltd", "ltd"],
  ["plc", "plc"],
  ["pvt", "pvt"],
  ["pte", "pte"],
  ["pty", "pty"],
  ["pbc", "pbc"],
  ["srl", "srl"],
  ["co", "co"],
  ["lp", "lp"],
  ["sa", "sa"]
];
var TAILS = { the: null, usa: "us", us: "us", unitedstates: "us", unitedstatesofamerica: "us", canada: "ca", mexico: "mx", puertorico: "pr", china: "cn", prchina: "cn", hongkong: "hk", taiwan: "tw", japan: "jp", korea: "kr", southkorea: "kr", india: "in", vietnam: "vn", thailand: "th", uk: "gb", unitedkingdom: "gb", ireland: "ie", germany: "de", france: "fr", italy: "it", spain: "es", netherlands: "nl", switzerland: "ch", israel: "il", australia: "au" };
var GLUED_FORMS = [["coltd", "ltd", "co"], ["pvtltd", "ltd", "pvt"]];
var ALL_FORMS = [...GLUED_FORMS, ...FORMS];
var TAIL_WORDS = 4;
var MIN2 = 2;
var list3 = (v) => Array.isArray(v) ? v : v ? [v] : [];
var GLUED = /\p{Ll}(LLC|LTD|INC|CORP)$/u;
var apartWords = (words2) => words2.flatMap((w) => {
  const n = GLUED.exec(w.text)?.[1].length;
  return n ? [{ text: w.text.slice(0, -n), key: w.key.slice(0, -n), at: w.at, end: w.end - n }, { text: w.text.slice(-n), key: w.key.slice(-n), at: w.end - n, end: w.end }] : [w];
});
var joined2 = (words2) => words2.map((w) => w.key).join("");
function takeForms(words2, known) {
  const forms = [];
  for (let again = true; again; ) {
    again = false;
    for (const [form, ...short] of known) {
      let n = 0;
      let key = "";
      while (n < 5 && n < words2.length - 1 && key.length < form.length) {
        n += 1;
        key = words2.at(-n).key + key;
      }
      if (key !== form) continue;
      words2.length -= n;
      forms.push(...short);
      again = true;
      break;
    }
  }
  return forms;
}
function read(words2, known) {
  let tail = null;
  let forms = [];
  for (let n = 1; n <= TAIL_WORDS && n < words2.length - 1 && !tail; n += 1) {
    const end = joined2(words2.slice(-n));
    if (!Object.hasOwn(TAILS, end)) continue;
    const before = words2.slice(0, -n);
    forms = takeForms(before, known);
    if (!forms.length) continue;
    const old = [...words2];
    takeForms(old, known);
    tail = { whole: joined2(old), ...TAILS[end] ? { place: TAILS[end] } : {} };
    words2.length = before.length;
  }
  if (!tail) forms = takeForms(words2, known);
  return { key: joined2(words2), forms, tail };
}
function company(name) {
  const source = String(name ?? "");
  const given = nameParts(source);
  const words2 = apartWords(given);
  const glued = words2.length > given.length || words2.some((w) => GLUED_FORMS.some(([form]) => w.key === form));
  const { key, forms, tail } = read(words2, ALL_FORMS);
  if (key.length < MIN2 || !/\p{L}/u.test(key) || key === "the") return null;
  return { key, forms, text: source.slice(words2[0].at, words2.at(-1).end), ...tail, ...glued ? { v7: read(given, FORMS).key } : {} };
}
var agree = (a, b) => (a.forms.every((f) => b.forms.includes(f)) || b.forms.every((f) => a.forms.includes(f))) && (!a.place || !b.place || a.place === b.place);
var parts = (name, by) => name.split(by).map((n) => n.replace(/^[\s,(]+|[\s,(]+$/g, "")).filter(Boolean);
var DBA = /\s*\b(?:dba|d\/b\/a|doing business as)\b:?\s*/i;
var DOTTED = /\s*\bd\.\s?b\.\s?a\b\.?:?\s*/i;
var split = (name) => parts(companyName(name), DBA).flatMap((n) => {
  const names = parts(n, DOTTED);
  return names[0] === n ? [[n]] : names.map((x) => [x, { v7: read(nameParts(n), FORMS).key }]);
});
var companyIn = ([name, more]) => {
  const c = company(name);
  return c && { ...c, ...more };
};
var companyOf = (brand) => {
  const [first] = split(brand);
  return first ? companyIn(first) : null;
};
var otherCompanies = (brand) => split(brand).slice(1).map(companyIn).filter((c) => c && !weak(c, ""));
var weak = (c, rest) => {
  const name = nameParts(c.text);
  return c.key.length < 3 || name.every((w) => EVERYDAY.has(w.key)) && (Boolean(rest) || name.length < 2);
};
function namesIn(source, r) {
  if (source === "consumer") {
    const before = foreignTitle(r) ? null : /^(.*?)\s+(?:Recalls?|Expands|Reannounces)\b/i.exec(String(r.Title ?? "").trim())?.[1];
    return [...before ? [["title", [before]]] : [], ...[["Manufacturers", "manufacturers"], ["Importers", "importers"], ["Distributors", "distributors"]].flatMap(([k, field]) => (r[k] ?? []).flatMap((m) => split(m.Name).map((n) => [field, n])))];
  }
  return [...split(r.recalling_firm).map((n) => ["firm", n]), ...["brand_name", "manufacturer_name"].flatMap((k) => list3(r.openfda?.[k]).flatMap((v) => split(v).map((n) => [`openfda.${k}`, n])))];
}
var IN_TEXT = /,\s*(?=(?:inc|incorporated|llc|l\.l\.c|ltd|limited|corp|corporation|co|company|lp|l\.p)\b)|\s+(?=(?:inc|incorporated|llc|l\.l\.c|ltd|corp|corporation)\b)/gi;
var FORM_AT = /^[,\s]\s*((?:inc|incorporated|llc|l\.l\.c|ltd|limited|corp|corporation|co|company|lp|l\.p)\b\.?(?:,?\s*(?:ltd|limited|inc|llc)\b\.?)?)/i;
function companyIndex(source, raws, brands) {
  const keys = /* @__PURE__ */ new Map();
  for (const c of brands) keys.set(c.key, Math.max(keys.get(c.key) ?? 0, nameParts(c.text).length + 2));
  const found = /* @__PURE__ */ new Map();
  if (!keys.size) return found;
  const put2 = (key, n, hit) => {
    if (!found.has(key)) found.set(key, /* @__PURE__ */ new Map());
    const at = found.get(key);
    if (!at.has(n)) at.set(n, []);
    at.get(n).push(hit);
  };
  const most = Math.max(...keys.values());
  raws.forEach((r, n) => {
    for (const [field, name] of namesIn(source, r)) {
      const c = companyIn(name);
      if (c && keys.has(c.key)) put2(c.key, n, { ...c, field, text: name[0] });
    }
    if (source === "consumer") return;
    const text = String(r.product_description ?? "");
    for (const m of text.matchAll(IN_TEXT)) {
      const words2 = nameParts(text.slice(Math.max(0, m.index - 120), m.index));
      const shift = Math.max(0, m.index - 120);
      let key = "";
      for (let i = 1; i <= words2.length && i <= most; i += 1) {
        const w = words2.at(-i);
        key = w.key + key;
        if (!keys.has(key) || !/[\p{Lu}\p{N}]/u.test(w.text)) continue;
        const form = FORM_AT.exec(text.slice(m.index));
        const whole = text.slice(shift + w.at, m.index + form[0].length);
        put2(key, n, { forms: [], ...company(whole), field: "productDescription", text: whole });
      }
    }
  });
  return found;
}
function companyFirst(name) {
  const words2 = String(name ?? "").split(/\s+/).filter(Boolean);
  for (let n = words2.length; n >= 2; n -= 1) {
    if (!/[\p{L}\p{N}]/u.test(words2[n - 1])) continue;
    const first = words2.slice(0, n).join(" ");
    const found = companyOf(first);
    if (found?.forms.length) return { company: found, first, rest: words2.slice(n).join(" ").replace(/^[\s\-\u2010-\u2015|:;,/]+/u, "") };
  }
  return null;
}
var MOST_CUTS = 8;
var SHOP = /^(?:(?:official|direct|online|outlet|store|shop|usa?)(?:[\s.\-]+|$))+$/i;
function alias(name) {
  const names = split(name);
  if (names.length < 2) return null;
  const last = names.at(-1)[0];
  const words2 = last.split(/\s+/);
  const cuts2 = [];
  for (let n = Math.min(words2.length, MOST_CUTS); n >= 1; n -= 1) {
    if (!/[\p{L}\p{N}]/u.test(words2[n - 1])) continue;
    const found = company(words2.slice(0, n).join(" "));
    const left = words2.slice(n).join(" ").replace(/^[\s\-\u2010-\u2015|:;,/)]+/u, "");
    const rest = SHOP.test(left) ? "" : left;
    if (found) cuts2.push({ company: found, rest, weak: weak(found, rest) });
  }
  const then = companyFirst(last);
  return { first: companyIn(names[0]), cuts: cuts2, sure: then && isProduct(then.rest) ? then : null };
}
function otherNames(source, raw, c) {
  const out = /* @__PURE__ */ new Set();
  for (const name of entriesIn(source, raw)) {
    const all = split(name).map(companyIn).filter(Boolean);
    if (all.length > 1 && all[0].key === c.key) for (const x of all.slice(1)) out.add(x.key);
  }
  return out;
}
var entriesIn = (source, r) => source === "consumer" ? ["Manufacturers", "Importers", "Distributors"].flatMap((k) => (r[k] ?? []).map((m) => m.Name)) : [r.recalling_firm, ...["brand_name", "manufacturer_name"].flatMap((k) => list3(r.openfda?.[k]))];
var v7Of = (c) => c.v7 ?? c.key;
function sameCompany(index, brand, n) {
  const hits = (brand && index.get(brand.key)?.get(n)) ?? [];
  const hit = hits.find((h) => agree(brand, h)) ?? hits[0];
  if (!hit) return null;
  const in7 = hits.filter((h) => v7Of(h) === v7Of(brand));
  const rule = !in7.length ? 8 : in7.some((h) => h.whole === brand.whole) ? null : 7;
  return { field: hit.field, text: hit.text, sure: agree(brand, hit), ...rule ? { rule } : {} };
}
var DASHES = "\\-\\u2010-\\u2015";
var SPLIT = new RegExp(`[\\s${DASHES}]+`);
var SQUASH = new RegExp(`[\\s${DASHES}]+`, "g");
var fold4 = (text) => String(text).normalize("NFKD").replace(/\p{M}/gu, "").replace(/[\u2018\u2019\u02BC]/g, "'").toLowerCase();
function wordIndex(postings) {
  const words2 = [...postings.keys()];
  const text = `
${words2.join("\n")}
`;
  const starts2 = [];
  let at = 1;
  for (const w of words2) {
    starts2.push(at);
    at += w.length + 1;
  }
  const wordAt = (pos) => {
    let lo = 0;
    let hi = starts2.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >> 1;
      if (starts2[mid] <= pos) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  };
  const cache = /* @__PURE__ */ new Map();
  return (part2) => {
    let found = cache.get(part2);
    if (!found) {
      found = /* @__PURE__ */ new Set();
      for (let pos = text.indexOf(part2); pos >= 0; ) {
        const w = wordAt(pos);
        for (const i of postings.get(words2[w])) found.add(i);
        pos = text.indexOf(part2, starts2[w] + words2[w].length);
      }
      cache.set(part2, found);
    }
    return found;
  };
}
function codeKeys(keyword) {
  const core2 = fold4(keyword).replace(/\D/g, "").replace(/^0+/, "");
  const keys = [core2.slice(0, 10)];
  if (core2.length >= 9 && core2.length <= 12) keys.push(core2.padStart(12, "0").slice(1, 11));
  return new Set(keys);
}
var PART = 4e6;
function candidates(texts, compiled, part2 = PART) {
  const byRecord = /* @__PURE__ */ new Map();
  for (let from = 0; from < texts.length; ) {
    let to = from;
    let size = 0;
    while (to < texts.length && (to === from || size + texts[to].length <= part2)) {
      size += texts[to].length;
      to += 1;
    }
    readPart(texts.slice(from, to), from, compiled, byRecord);
    from = to;
  }
  return byRecord;
}
function readPart(texts, from, compiled, byRecord) {
  const add = (at, c) => {
    const i = from + at;
    const list6 = byRecord.get(i);
    if (list6) list6.push(c);
    else byRecord.set(i, [c]);
  };
  const codes = /* @__PURE__ */ new Map();
  for (const c of compiled) if (c.type === "code") for (const k of codeKeys(c.keyword)) codes.set(k, [...codes.get(k) ?? [], c]);
  const lengths = [...new Set([...codes.keys()].map((k) => k.length))];
  const lettered = /* @__PURE__ */ new Map();
  const plain3 = /* @__PURE__ */ new Map();
  const needPlain = compiled.some((c) => c.type !== "code" && c.hint && !/\p{L}/u.test(c.hint));
  texts.forEach((text, i) => {
    for (const w of new Set(text.split(SPLIT))) {
      if (!w) continue;
      const postings = /\p{L}/u.test(w) ? lettered : plain3;
      if (postings === plain3 && !needPlain) continue;
      const list6 = postings.get(w);
      if (list6) list6.push(i);
      else postings.set(w, [i]);
    }
    if (!codes.size) return;
    const hit = /* @__PURE__ */ new Set();
    const tight = text.replace(SQUASH, "");
    let run3 = 0;
    for (let i2 = 0; i2 <= tight.length; i2 += 1) {
      const digit = i2 < tight.length ? tight.charCodeAt(i2) - 48 : -1;
      if (digit >= 0 && digit <= 9) {
        run3 += 1;
        continue;
      }
      if (run3 >= 6) for (const n of lengths) for (let k = i2 - run3; k + n <= i2; k += 1) for (const c of codes.get(tight.slice(k, k + n)) ?? []) hit.add(c);
      run3 = 0;
    }
    for (const c of hit) add(i, c);
  });
  const inLettered = wordIndex(lettered);
  const inPlain = wordIndex(plain3);
  for (const c of compiled) {
    if (c.type === "code") continue;
    if (!c.hint) {
      texts.forEach((_, i) => add(i, c));
      continue;
    }
    for (const i of inLettered(c.hint)) add(i, c);
    if (!/\p{L}/u.test(c.hint)) {
      for (const i of inPlain(c.hint)) if (!inLettered(c.hint).has(i)) add(i, c);
    }
  }
}
var MAX_PRODUCTS = 2e3;
var MAX_TEXT = 200;
var LONG_NAME_WORDS = 6;
var COLUMNS = {
  id: ["id", "sku", "seller sku", "seller-sku", "asin", "item id", "product id", "item number"],
  name: ["name", "product", "product name", "item", "item name", "item-name", "title", "description", "\uC81C\uD488", "\uC81C\uD488\uBA85", "\uC0C1\uD488", "\uC0C1\uD488\uBA85", "\uD488\uBA85", "\uD488\uBAA9", "\uD488\uBAA9\uBA85", "\uC774\uB984", "\uBB3C\uAC74"],
  brand: ["brand", "brand name", "manufacturer", "vendor", "\uBE0C\uB79C\uB4DC", "\uC81C\uC870\uC0AC", "\uC81C\uC870\uC6D0", "\uBA54\uC774\uCEE4"],
  model: ["model", "model number", "model no", "mpn", "part number", "\uBAA8\uB378", "\uBAA8\uB378\uBA85", "\uBAA8\uB378\uBC88\uD638"],
  upc: ["upc", "ean", "gtin", "barcode", "upc/ean", "gtin/upc", "upc code", "variant barcode", "ndc", "\uBC14\uCF54\uB4DC", "\uBC14\uCF54\uB4DC\uBC88\uD638"]
};
var headerName = (h) => String(h).normalize("NFC").trim().toLowerCase().replace(/_/g, " ");
var NOTHING = /^(?:n\/?a|none|null|undefined|unknown|unbranded|generic|does not apply|-+|\.+)$/i;
var clean = (v) => {
  if (v === void 0 || v === null || typeof v === "object") return null;
  const s = String(v).replace(/\s+/g, " ").trim();
  return s && !NOTHING.test(s) ? s : null;
};
function parseTable(text) {
  const src = String(text ?? "").replace(/^\uFEFF/, "");
  if (!src.trim()) return [];
  const first = src.trimStart().split(/\r?\n/)[0];
  const count = (c) => first.split(c).length - 1;
  const sep = count("	") ? "	" : count(";") > count(",") ? ";" : ",";
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const endCell = () => {
    row.push(cell);
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (row.some((c) => c.trim())) rows.push(row);
    row = [];
  };
  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (src[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (ch === '"' && !cell.trim()) {
      quoted = true;
      cell = "";
    } else if (ch === sep) endCell();
    else if (ch === "\n") endRow();
    else if (ch !== "\r") cell += ch;
  }
  if (quoted) throw new Error('productTable has a quote (") that is never closed. Nothing was checked.');
  endRow();
  return rows;
}
function readTable(text) {
  const rows = parseTable(text);
  if (!rows.length) return [];
  const head2 = rows[0].map(headerName);
  const at = {};
  for (const [field, names] of Object.entries(COLUMNS)) {
    const hit = names.map((n) => head2.indexOf(n)).find((i) => i >= 0);
    if (hit !== void 0) at[field] = hit;
  }
  if (!["name", "model", "upc", "brand"].some((f) => f in at)) {
    if (rows.every((r) => r.length === 1)) return rows.map((r) => r[0]);
    throw new Error("The first line of productTable must name the columns, for example: sku,name,brand,model,upc. Nothing was checked.");
  }
  return rows.slice(1).map((r) => Object.fromEntries(Object.entries(at).map(([f, i]) => [f, r[i]])));
}
function readCode(v) {
  if (/^\d(?:[.,]\d+)?e\+?\d+$/i.test(v)) return { problem: `"${v}" is a barcode that a spreadsheet has rounded, so it was not used. Format the column as text and export it again.` };
  const digits = v.replace(/[\s\-\u2010-\u2015]/g, "").replace(/\.0+$/, "");
  if (!/^\d{8,14}$/.test(digits) || /^0+$/.test(digits)) return { problem: `"${v.slice(0, 40)}" is not a UPC, EAN, GTIN or NDC of 8 to 14 digits, so it was not used.` };
  return { code: digits };
}
function readProduct(raw) {
  const warnings = [];
  let p = raw;
  if (typeof raw === "string" || typeof raw === "number") {
    const s = clean(raw);
    p = s && /^\d[\d\s-]*$/.test(s) && readCode(s).code ? { upc: s } : { name: s };
  } else if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  for (const f of ["id", "name", "brand", "model"]) {
    out[f] = clean(p[f] ?? (f === "id" ? p.sku : void 0));
    if (out[f]?.length > MAX_TEXT) {
      out[f] = out[f].slice(0, MAX_TEXT).trim();
      warnings.push(`The ${f} was cut to ${MAX_TEXT} characters.`);
    }
  }
  out.upc = null;
  const code = clean(p.upc ?? p.gtin ?? p.ean ?? p.barcode);
  if (code) {
    const { code: ok, problem } = readCode(code);
    if (ok) out.upc = ok;
    else warnings.push(problem);
  }
  if (!out.name && !out.model && !out.upc && !out.brand) return id(out) ? { ...out, others: [], warnings, empty: true } : null;
  out.company = out.brand ? companyOf(out.brand) : null;
  out.others = out.brand ? otherCompanies(out.brand) : [];
  out.two = out.name && !out.brand ? alias(out.name) : null;
  out.inName = out.name && !out.brand && !out.two ? companyFirst(out.name) : null;
  const asWritten = out.name && out.brand ? besideBrand(out.name, out.brand) : null;
  const rest = asWritten ?? (out.name && out.company?.forms.length ? besideBrand(out.name, out.company.text) : null);
  out.restByCompany = Boolean(rest && !asWritten);
  if (rest) out.rest = rest;
  out.longName = Boolean(out.name) && (rest ?? out.name).split(" ").length > LONG_NAME_WORDS;
  out.notEnglish = [...out.name ?? ""].some((ch) => /\p{L}/u.test(ch) && !/[\p{Script=Latin}\p{Script=Greek}\p{Script=Common}]/u.test(ch));
  return { ...out, warnings };
}
var id = (p) => p.id;
function readProducts({ products: products2, productTable } = {}) {
  if (products2 !== void 0 && products2 !== null && !Array.isArray(products2)) throw new Error("products must be a list. Nothing was checked.");
  const all = [...products2 ?? [], ...readTable(productTable)];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  let duplicates = 0;
  all.forEach((raw, i) => {
    const p = readProduct(raw);
    if (!p) return;
    const key = JSON.stringify([p.id, p.name, p.brand, p.model, p.upc].map((x) => x?.toLowerCase() ?? null));
    if (seen.has(key)) {
      duplicates += 1;
      return;
    }
    seen.add(key);
    out.push({ position: i + 1, ...p });
  });
  if (!out.length) throw new Error("No product to check. Give at least one name, model, UPC or brand in products or productTable.");
  if (out.length > MAX_PRODUCTS) throw new Error(`${out.length} products are more than the ${MAX_PRODUCTS} that fit in one run. Split the list. Nothing was checked.`);
  return { products: out, duplicates };
}
var DAY2 = 864e5;
var SOURCES = {
  consumer: "CPSC consumer products",
  food: "FDA food",
  drug: "FDA drugs",
  device: "FDA medical devices"
};
var NEVER_EMPTY_DAYS = 60;
var CPSC_CHUNK_DAYS = 180;
var FDA_PAGE = 1e3;
var FDA_MAX_SKIP = 25e3;
var ymd = (ms) => new Date(ms).toISOString().slice(0, 10);
function isCpscFault(rows) {
  const given = (v) => !["", "0", "null", "undefined"].includes(String(v).trim());
  return rows.some((r) => /^\s*error\b.*\brecalls?\b/i.test(r?.Title ?? "")) || rows.length > 0 && rows.every((r) => !given(r?.RecallID) && !given(r?.RecallNumber));
}
async function getJson(url, name, { fetchImpl, sleep, timeoutMs }) {
  let problem;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if (attempt) await sleep(attempt * 3e3);
    try {
      const res = await fetchImpl(url, { headers: { accept: "application/json", "user-agent": "us-recall-check-product-list/0.1" }, signal: AbortSignal.timeout(timeoutMs) });
      const text = await res.text();
      let body = null;
      try {
        body = JSON.parse(text);
      } catch {
      }
      const fault = res.ok && Array.isArray(body) && isCpscFault(body);
      if (res.ok && body !== null && !fault) return body;
      if (res.status === 404 && body?.error?.code === "NOT_FOUND") return { results: [], meta: { results: { total: 0 } } };
      problem = fault ? "CPSC answered with an error instead of recalls" : res.ok ? `${name} sent a page that is not data` : `${name} answered with error ${res.status}`;
      if (res.status >= 400 && res.status < 500 && ![404, 408, 429].includes(res.status)) break;
    } catch (e) {
      problem = e?.name === "TimeoutError" ? `${name} did not answer in time` : `could not reach ${name}`;
    }
  }
  throw new Error(problem);
}
async function readCpsc(from, to, net) {
  const rows = [];
  for (let start = from; start <= to; start += CPSC_CHUNK_DAYS * DAY2) {
    const end = Math.min(start + (CPSC_CHUNK_DAYS - 1) * DAY2, to);
    const body = await getJson(`https://www.saferproducts.gov/RestWebServices/Recall?format=json&RecallDateStart=${ymd(start)}&RecallDateEnd=${ymd(end)}`, "CPSC", net);
    if (!Array.isArray(body)) throw new Error("CPSC sent an answer in an unknown form");
    rows.push(...body);
  }
  return rows;
}
async function readFda(kind, from, to, net) {
  const search = `report_date:[${ymd(from).replaceAll("-", "")}+TO+${ymd(to).replaceAll("-", "")}]`;
  const rows = [];
  let total = null;
  for (let skip = 0; skip <= FDA_MAX_SKIP; skip += FDA_PAGE) {
    const body = await getJson(`https://api.fda.gov/${kind}/enforcement.json?search=${search}&limit=${FDA_PAGE}&skip=${skip}&sort=report_date:desc`, "openFDA", net);
    if (!Array.isArray(body.results)) throw new Error("openFDA sent an answer in an unknown form");
    total ??= body.meta?.results?.total ?? null;
    rows.push(...body.results);
    if (body.results.length < FDA_PAGE || total !== null && rows.length >= total) break;
  }
  if (total !== null && rows.length < total) throw new Error(`openFDA sent ${rows.length} of ${total} reports`);
  return rows;
}
async function readSource(source, daysBack, options = {}) {
  const net = { fetchImpl: options.fetch ?? globalThis.fetch, sleep: options.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms))), timeoutMs: options.timeoutMs ?? 6e4 };
  const to = options.now ?? Date.now();
  const from = to - daysBack * DAY2;
  const raw = source === "consumer" ? await readCpsc(from, to, net) : await readFda(source, from, to, net);
  if (!raw.length && daysBack >= NEVER_EMPTY_DAYS) throw new Error(`${SOURCES[source]}: the list came back empty, which cannot be right for ${daysBack} days`);
  const key = source === "consumer" ? ["RecallNumber"] : ["recall_number"];
  const seen = /* @__PURE__ */ new Set();
  return raw.map((r) => source !== "consumer" && r.recall_number && !/\d/.test(r.recall_number) ? { ...r, recall_number: "" } : r).filter((r) => {
    const k = rowId2(r, hasKey2(r, key) ? key : [""]);
    return !seen.has(k) && seen.add(k);
  });
}
var MAX_DAYS = 1095;
var TEXT = 500;
var MAX_RECALLS = 1e5;
var NOT_ENGLISH = "The U.S. recall lists are in English, so this name cannot be found in them. Use the English name.";
var STATUSES = ["match", "possible_match", "other_brand", "not_checked", "no_match"];
var iso = (v) => {
  const s = String(v ?? "");
  const m = /^(\d{4})-?(\d{2})-?(\d{2})/.exec(s);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
};
var cut = (v) => {
  const s = v === void 0 || v === null || v === "" ? null : String(v);
  return s && s.length > TEXT ? `${s.slice(0, TEXT)}...` : s;
};
var cpscText = (r) => [
  r.Title,
  r.Description,
  ...(r.Products ?? []).flatMap((p) => [p.Name, p.Model, p.Type, p.Description]),
  ...(r.ProductUPCs ?? []).map((u) => u.UPC),
  ...(r.Manufacturers ?? []).map((m) => m.Name),
  ...(r.Hazards ?? []).map((h) => h.Name),
  ...(r.Importers ?? []).map((m) => m.Name),
  ...(r.Distributors ?? []).map((m) => m.Name)
];
var list4 = (v) => Array.isArray(v) ? v : v ? [v] : [];
var fdaText = (r) => [
  r.product_description,
  r.recalling_firm,
  r.reason_for_recall,
  r.code_info,
  r.more_code_info,
  ...list4(r.openfda?.upc),
  ...list4(r.openfda?.package_ndc),
  ...list4(r.openfda?.product_ndc),
  ...["brand_name", "generic_name", "substance_name", "manufacturer_name"].flatMap((k) => list4(r.openfda?.[k]))
];
var companies = (source, raw) => source === "consumer" ? [["Importers", "importers"], ["Distributors", "distributors"]].flatMap(([k, field]) => (raw[k] ?? []).map((m) => [field, companyName(m.Name)])) : ["brand_name", "manufacturer_name"].flatMap((k) => list4(raw.openfda?.[k]).map((v) => [`openfda.${k}`, v]));
var brandsOf = (source, raw, compiled) => new Set(matchFields(compiled, companies(source, raw)).matchReasons.filter((r) => r.level === "exact").map((r) => r.keyword));
var nameFields = (source, raw) => [
  ...source === "consumer" ? [...foreignTitle(raw) ? [] : [["title", raw.Title]], ...(raw.Products ?? []).map((p) => ["products.name", p.Name]), ...(raw.Manufacturers ?? []).map((m) => ["manufacturers", companyName(m.Name)])] : [["productDescription", raw.product_description], ["recallingFirm", raw.recalling_firm]],
  ...companies(source, raw)
];
var ADDED_FIELDS = /^(?:importers|distributors|openfda\.(?:brand|generic|substance|manufacturer)_name)$/;
function toRecord(source, raw, compiled) {
  if (source === "consumer") {
    const r2 = normalize(raw, compiled, { soften: true });
    return { reasons: r2.matchReasons, recall: { source: SOURCES[source], recallNumber: r2.recallNumber ? String(r2.recallNumber) : null, date: iso(r2.recallDate), title: cut(r2.title), product: cut((raw.Products ?? []).map((p) => p.Name).filter(Boolean).join("; ")), reason: cut(r2.hazards.join("; ")), remedy: cut(r2.remedies.join("; ")), classification: null, url: r2.url || null } };
  }
  const r = normalize2(raw, source, compiled, { names: true });
  const number = r.recallNumber ? String(r.recallNumber) : null;
  return { reasons: r.matchReasons, recall: { source: SOURCES[source], recallNumber: number, date: iso(r.reportDate), title: cut(r.productDescription), product: null, reason: cut(r.reasonForRecall), remedy: null, classification: r.classification || null, url: number ? `https://api.fda.gov/${source}/enforcement.json?search=recall_number:%22${encodeURIComponent(number)}%22` : null } };
}
var NAMES_THE_PRODUCT = /* @__PURE__ */ new Set(["title", "products.name", "products.type", "products.model", "productDescription"]);
var LOT_FIELDS = /* @__PURE__ */ new Set(["codeInfo", "moreCodeInfo"]);
var looksLikeModel = (s) => /\d/.test(s) && s.replace(/[^\p{L}\p{N}]/gu, "").length >= 4;
var STRONG = 3;
var POSSIBLE = 2;
var OTHER_BRAND = 1;
function rate(kind, term, reason, hasBrand, brandFound) {
  const exact = reason.level === "exact";
  if (kind === "upc") return exact ? STRONG : POSSIBLE;
  if (kind === "brand") return POSSIBLE;
  let level = exact ? STRONG : POSSIBLE;
  const modelLike2 = kind === "model" || !term.includes(" ") && looksLikeModel(term);
  if (modelLike2) {
    if (!looksLikeModel(term) || LOT_FIELDS.has(reason.field)) level = POSSIBLE;
    if (hasBrand && !brandFound) level = POSSIBLE;
  } else {
    if (!NAMES_THE_PRODUCT.has(reason.field)) level = POSSIBLE;
    if (hasBrand && !brandFound) level = OTHER_BRAND;
  }
  return level;
}
var capped = (level, kind, brand) => brand && !brand.sure && kind !== "upc" ? Math.min(level, POSSIBLE) : level;
var readDays = (v) => {
  if (v === void 0 || v === null || v === "") return 365;
  if (!Number.isInteger(v) || v < 1 || v > MAX_DAYS) throw new Error(`daysBack must be a whole number from 1 to ${MAX_DAYS}. Nothing was checked.`);
  return v;
};
var readMax = (v) => {
  if (v === void 0 || v === null || v === "") return 5;
  if (!Number.isInteger(v) || v < 1 || v > MAX_RECALLS) throw new Error(`maxRecallsPerProduct must be a whole number from 1 to ${MAX_RECALLS}. Nothing was checked.`);
  return v;
};
function readInput(input = {}) {
  const { products: products2, duplicates } = readProducts(input);
  const daysBack = readDays(input.daysBack);
  const max = readMax(input.maxRecallsPerProduct);
  const asked = input.sources?.length ? [...new Set(input.sources)] : ["consumer", "food", "drug"];
  const wrong = asked.filter((s) => !(s in SOURCES));
  if (wrong.length) throw new Error(`Unknown source: ${wrong.join(", ")}. Use consumer, food, drug or device. Nothing was checked.`);
  const ignore = new Set((input.ignoreRecallNumbers ?? []).map((x) => String(x).trim().toLowerCase()).filter(Boolean));
  return { products: products2, duplicates, daysBack, max, sources: asked, ignore };
}
function writingsOf(recalls) {
  const out = /* @__PURE__ */ new Map();
  for (const { given, recall } of recalls.filter((x) => x.match !== "other_brand").flatMap((x) => x.writtenAs ?? [])) {
    const all = out.get(given) ?? /* @__PURE__ */ new Map();
    if (!all.has(recall.toLowerCase())) all.set(recall.toLowerCase(), recall);
    out.set(given, all);
  }
  return [...out].map(([given, all]) => [given, [...all.values()]]);
}
function formsOf(recalls) {
  const out = /* @__PURE__ */ new Map();
  for (const { given, recall } of recalls.flatMap((x) => x.otherForm ?? [])) out.set(given, (out.get(given) ?? /* @__PURE__ */ new Map()).set(recall.toLowerCase(), recall));
  return [...out].map(([given, all]) => [given, [...all.values()]]);
}
function partsOf(recalls) {
  const out = /* @__PURE__ */ new Map();
  for (const { given, first, rest } of recalls.flatMap((x) => x.apart ?? [])) out.set(given, (out.get(given) ?? /* @__PURE__ */ new Map()).set(`${first}
${rest}`.toLowerCase(), [first, rest]));
  return [...out].map(([given, all]) => [given, [...all.values()]]);
}
var pluralKeys = (key) => !key ? [] : /[^s]s$/.test(key) && key.length > 4 ? [key, key.slice(0, -1)] : [key, `${key}s`];
async function check(job, options = {}) {
  const { products: products2, daysBack, max, sources, ignore } = job;
  const now = options.now ?? Date.now();
  const terms = /* @__PURE__ */ new Map();
  const term = (v) => {
    const f = fold4(v).trim();
    if (!terms.has(f)) terms.set(f, v);
    return terms.get(f);
  };
  const users = /* @__PURE__ */ new Map();
  for (const p of products2) {
    const kinds = [["upc", p.upc], ["model", p.model], ["name", p.name], ["rest", p.rest], ["brand", p.brand]].filter(([, v]) => v);
    for (const [kind, v] of kinds) {
      const t = term(v);
      if (!users.has(t)) users.set(t, []);
      users.get(t).push([p, kind]);
    }
  }
  const compiled = compileKeywords([...terms.values()]);
  const brandKeys = new Map(products2.map((p) => [p, [brandKey(p.brand)].filter(Boolean)]));
  const nameKeys = new Map(products2.map((p) => [p, [p.name, p.rest].filter(Boolean).map((given) => ({ given, keys: pluralKeys(brandKey(given)) }))]));
  const wanted = wantedKeys([...[...brandKeys.values()].flat(), ...[...nameKeys.values()].flat().flatMap((w) => w.keys)]);
  const twoParts = new Map(products2.filter((p) => !p.brand).map((p) => [p, [...cuts(p.name), ...lastCuts(p.name)]]).filter(([, c]) => c.length));
  const firstKeys = new Set([...twoParts.values()].flat().map((c) => c.key));
  const restOf = /* @__PURE__ */ new Map();
  const readyRest = (rest) => {
    if (!restOf.has(rest)) restOf.set(rest, [compileKeywords([rest]), wantedKeys(pluralKeys(brandKey(rest)))]);
    return restOf.get(rest);
  };
  const settled = await Promise.allSettled(sources.map((s) => readSource(s, daysBack, { ...options, now })));
  const failed = settled.flatMap((s, i) => s.status === "rejected" ? [{ source: SOURCES[sources[i]], problem: s.reason.message }] : []);
  if (failed.length === sources.length) throw new Error(`No recall list could be read: ${failed.map((f) => `${f.source} (${f.problem})`).join("; ")}. Nothing was checked and no product was charged. Try again later.`);
  const found = new Map(products2.map((p) => [p, []]));
  const recordsRead = {};
  settled.forEach((s, i) => {
    if (s.status === "rejected") return;
    const source = sources[i];
    const raws = s.value.filter((r) => !ignore.has(String(r.RecallNumber ?? r.recall_number ?? "").toLowerCase()));
    recordsRead[SOURCES[source]] = s.value.length;
    const texts = raws.map((r) => fold4((source === "consumer" ? cpscText(r) : fdaText(r)).filter(Boolean).join("\n")));
    const written = raws.map((r) => writtenBrands(nameFields(source, r), wanted));
    const otherWriting = (keys, given, n) => keys.flatMap((k) => written[n].get(k) ?? []).find((w) => sameWriting(given, w.text)) ?? null;
    const holders = /* @__PURE__ */ new Map();
    written.forEach((m, n) => {
      for (const k of m.keys()) holders.set(k, [...holders.get(k) ?? [], n]);
    });
    const note = (given, w) => w?.sure ? [{ given, recall: w.text }] : [];
    const firms2 = companyIndex(source, raws, products2.flatMap((p) => [p.company ?? p.inName?.company, ...p.others, ...p.two ? [p.two.first, ...p.two.cuts.map((t) => t.company)] : []]).filter(Boolean));
    const secondIn = (p, n) => {
      for (const x of p.others) {
        const c = sameCompany(firms2, x, n);
        if (c) return { ...c, rule: 9 };
      }
      return null;
    };
    const brandIn = (p, n) => {
      const w = otherWriting(brandKeys.get(p), p.brand, n);
      if (w) return { ...w, sure: true };
      const c = sameCompany(firms2, p.company, n) ?? secondIn(p, n);
      return c && { ...c, company: true };
    };
    const about = (given, w, byRest = false, rule = 0) => ({ ...w && !w.sure ? { otherForm: { given, recall: w.text } } : {}, ...w?.company || byRest ? { byCompany: true } : {}, ...w?.rule || rule ? { rule: Math.max(w?.rule ?? 0, rule) } : {} });
    const aboutRow = (p, w, byRest) => about(p.brand, w, byRest, !byRest ? 0 : p.company.v7 ? 8 : p.company.whole ? 7 : 0);
    const seen = /* @__PURE__ */ new Set();
    const withBrand = /* @__PURE__ */ new Set();
    for (const [n, some] of candidates(texts, compiled)) {
      const { reasons, recall } = toRecord(source, raws[n], some);
      if (!reasons.length) continue;
      const brands = brandsOf(source, raws[n], some);
      const hits = /* @__PURE__ */ new Map();
      for (const reason of reasons) {
        for (const [p, kind] of users.get(reason.keyword)) {
          if (!hits.has(p)) hits.set(p, []);
          hits.get(p).push([kind, reason]);
        }
      }
      for (const [p, all] of hits) {
        const inText = all.some(([kind, r]) => kind === "brand" && r.level === "exact");
        const asGiven = inText || all.some(([kind, r]) => kind === "brand" && brands.has(r.keyword));
        if (asGiven) withBrand.add(`${n} ${p.position}`);
        const other = p.brand && !asGiven ? brandIn(p, n) : null;
        const brandFound = asGiven || Boolean(other);
        const own = all.filter(([kind]) => kind === "rest" ? brandFound || !modelLike(p.rest) : kind !== "brand" || !(p.name || p.model || p.upc)).map(([kind, r]) => [kind === "rest" ? "name" : kind, r, kind === "rest"]);
        if (!own.length) continue;
        const rated = own.map(([kind, r, rest]) => ({ kind, r, rest, level: capped(rate(kind, r.keyword, r, Boolean(p.brand), brandFound), kind, other) })).sort((a, b) => b.level - a.level || Number(a.rest) - Number(b.rest));
        const best = rated[0];
        seen.add(`${n} ${p.position}`);
        found.get(p).push({
          level: best.level,
          recall: { match: best.level === STRONG ? "match" : best.level === POSSIBLE ? "possible_match" : "other_brand", ...recall, matchedOn: [...new Set(rated.filter((x) => x.level === best.level).map((x) => x.kind))], matchedText: best.r.matchedText, foundIn: best.r.field, context: best.r.snippet, brandFound: p.brand ? brandFound : null, byAddedName: ADDED_FIELDS.test(best.r.field) || asGiven && !inText, writtenAs: note(p.brand, other), ...rated.every((x) => x.rest) ? { withoutBrand: p.rest } : {}, ...aboutRow(p, other, p.restByCompany && rated.every((x) => x.rest)) }
        });
      }
    }
    for (const p of products2) {
      const byName = Boolean(p.name);
      if (!byName && (!p.brand || p.model || p.upc)) continue;
      for (const { given, keys } of byName ? nameKeys.get(p) : [{ given: p.brand, keys: brandKeys.get(p) }]) {
        for (const n of new Set(keys.flatMap((k) => holders.get(k) ?? []))) {
          const pair2 = `${n} ${p.position}`;
          const w = seen.has(pair2) ? null : otherWriting(keys, given, n);
          if (!w) continue;
          const brand = byName && p.brand && !withBrand.has(pair2) ? brandIn(p, n) : null;
          const brandFound = !byName || withBrand.has(pair2) || Boolean(brand);
          if (given === p.rest && modelLike(p.rest) && !brandFound) continue;
          const level = p.brand && !brandFound ? OTHER_BRAND : POSSIBLE;
          const { recall } = toRecord(source, raws[n], []);
          found.get(p).push({ level, recall: { match: level === POSSIBLE ? "possible_match" : "other_brand", ...recall, matchedOn: [byName ? "name" : "brand"], matchedText: w.text, foundIn: w.field, context: w.text, brandFound: p.brand ? brandFound : null, byAddedName: false, writtenAs: [...note(given, { ...w, sure: true }), ...note(p.brand, brand)], ...byName && given === p.rest ? { withoutBrand: p.rest } : {}, ...aboutRow(p, brand, p.restByCompany && given === p.rest) } });
          seen.add(pair2);
        }
      }
    }
    const firsts = firstWords(source, raws, firstKeys);
    for (const [p, some] of twoParts) {
      for (const c of some) {
        for (const [n, ways] of firsts.get(c.key) ?? []) {
          const pair2 = `${n} ${p.position}`;
          const first = seen.has(pair2) ? null : ways.find((w) => (!c.last || w.own) && sameWriting(c.first, w.text))?.text;
          if (!first) continue;
          const rest = namesRest(source, raws[n], ...readyRest(c.rest), c.rest);
          if (!rest) continue;
          seen.add(pair2);
          const { recall } = toRecord(source, raws[n], []);
          found.get(p).push({ level: POSSIBLE, recall: { match: "possible_match", ...recall, matchedOn: ["name"], matchedText: rest.text, foundIn: rest.field, context: `${first} ... ${rest.text}`, brandFound: null, byAddedName: false, writtenAs: [], apart: { given: p.name, first, rest: rest.text, ...c.last ? { last: true } : {} } } });
        }
      }
    }
    for (const p of products2) {
      const alone = p.company && !p.name && !p.model && !p.upc;
      const one = alone ? { company: p.company, first: p.brand, rest: "" } : p.inName;
      if (!one) continue;
      const asked = [one.company, ...alone ? p.others : []];
      for (const n of new Set(asked.flatMap((c) => [...firms2.get(c.key)?.keys() ?? []]))) {
        const pair2 = `${n} ${p.position}`;
        if (seen.has(pair2)) continue;
        const w = { ...sameCompany(firms2, one.company, n) ?? secondIn(p, n), company: true };
        const rest = one.rest ? namesRest(source, raws[n], ...readyRest(one.rest), one.rest) : null;
        if (one.rest && !rest) continue;
        seen.add(pair2);
        const { recall } = toRecord(source, raws[n], []);
        const at = rest ? { matchedText: rest.text, foundIn: rest.field, context: `${w.text} ... ${rest.text}`, writtenAs: [], apart: { given: p.name, first: w.text, rest: rest.text } } : { matchedText: w.text, foundIn: w.field, context: w.text, writtenAs: note(one.first, w) };
        found.get(p).push({ level: POSSIBLE, recall: { match: "possible_match", ...recall, matchedOn: [alone ? "brand" : "name"], brandFound: alone ? true : null, byAddedName: false, ...at, ...about(one.first, w, false, alone ? 0 : one.company.v7 ? 8 : 7) } });
      }
    }
    for (const p of products2) {
      const a = p.two;
      if (!a) continue;
      const product = (n, t) => isProduct(t.rest) ? namesRest(source, raws[n], ...readyRest(t.rest), t.rest) : null;
      for (const n of new Set([a.first, ...a.cuts.map((t) => t.company)].flatMap((c) => [...firms2.get(c?.key)?.keys() ?? []]))) {
        const pair2 = `${n} ${p.position}`;
        if (seen.has(pair2)) continue;
        let w = a.first && sameCompany(firms2, a.first, n);
        let rest = null;
        let by = null;
        if (w) {
          const others = otherNames(source, raws[n], a.first);
          const cut2 = a.sure ?? a.cuts.find((t) => others.has(t.company.key));
          for (const t of cut2 ? [cut2] : a.cuts) {
            rest = product(n, t);
            if (rest) {
              by = t;
              break;
            }
          }
          if (cut2 && isProduct(cut2.rest) && !rest) continue;
          w = { ...w, rule: a.first.forms.length ? Math.max(w.rule ?? 0, a.first.v7 ? 8 : 7) : 9 };
        } else {
          by = a.cuts.find((t) => !t.weak && (w = sameCompany(firms2, t.company, n)));
          if (!by) continue;
          if (isProduct(by.rest)) {
            rest = product(n, by);
            if (!rest) continue;
          } else if (by.rest) continue;
          w = { ...w, rule: 9 };
        }
        const { recall } = toRecord(source, raws[n], []);
        const names = rest ? p.name.slice(0, p.name.lastIndexOf(by.rest)).replace(/[\s\-\u2010-\u2015|:;,/]+$/u, "") : p.name;
        const at = rest ? { matchedText: rest.text, foundIn: rest.field, context: `${w.text} ... ${rest.text}`, writtenAs: [], apart: { given: p.name, first: w.text, rest: rest.text } } : { matchedText: w.text, foundIn: w.field, context: w.text, writtenAs: note(p.name, w) };
        found.get(p).push({ level: POSSIBLE, recall: { match: "possible_match", ...recall, matchedOn: ["name"], brandFound: null, byAddedName: false, ...at, ...about(names, { ...w, company: true }) } });
      }
    }
  });
  const from = iso(new Date(now - daysBack * 864e5).toISOString());
  const to = iso(new Date(now).toISOString());
  const results = products2.map((p) => {
    const hits = found.get(p).sort((a, b) => b.level - a.level || String(b.recall.date).localeCompare(String(a.recall.date)) || String(b.recall.recallNumber).localeCompare(String(a.recall.recallNumber)));
    const warnings = [...p.warnings];
    const nothingToSearch = p.empty || (p.longName || p.notEnglish) && !p.model && !p.upc;
    if (p.longName) warnings.push(`The name has more than 6 words. A recall has to contain them in this order, so it is rarely found. Use a short name such as "space heater".${nothingToSearch ? "" : " The other fields were checked."}`);
    if (p.notEnglish) warnings.push(`${NOT_ENGLISH}${nothingToSearch ? "" : " The other fields were checked."}`);
    if (p.empty) warnings.push("No usable name, model, UPC or brand is left in this row.");
    warnings.push(...writingsOf(hits.map((h) => h.recall)).map(([given, all]) => `"${given}" is also written ${all.slice(0, 3).map((w) => `"${w}"`).join(", ")} in the recalls. It was taken as the same name.`));
    warnings.push(...formsOf(hits.map((h) => h.recall)).map(([given, all]) => `The recalls name ${all.slice(0, 3).map((w) => `"${w}"`).join(", ")}. The name is that of "${given}", the legal form or the country is not. Check that it is the same company.`));
    warnings.push(...partsOf(hits.map((h) => h.recall)).map(([given, all]) => `Some recalls do not have "${given}" as one name. They say ${all.slice(0, 3).map(([a, b]) => `"${a}" and "${b}"`).join(", or ")} apart from each other.`));
    let status;
    if (hits.length) status = hits[0].recall.match;
    else status = failed.length || nothingToSearch ? "not_checked" : "no_match";
    return {
      status,
      position: p.position,
      id: p.id,
      name: p.name,
      brand: p.brand,
      model: p.model,
      upc: p.upc,
      recallsFound: hits.length,
      matches: hits.filter((h) => h.level === STRONG).length,
      possibleMatches: hits.filter((h) => h.level === POSSIBLE).length,
      newestRecallDate: hits.map((h) => h.recall.date).filter(Boolean).sort().at(-1) ?? null,
      recalls: hits.slice(0, max).map((h) => h.recall),
      searchedFrom: from,
      searchedTo: to,
      sourcesChecked: sources.map((s) => SOURCES[s]).filter((s) => s in recordsRead),
      sourcesNotChecked: failed.map((f) => f.source),
      warnings,
      // A result is charged only when every source was read and there was something to search for.
      charged: !failed.length && status !== "not_checked"
    };
  });
  const counts = Object.fromEntries(STATUSES.map((s) => [s, results.filter((r) => r.status === s).length]));
  return {
    results,
    summary: {
      products: results.length,
      ...counts,
      duplicatesRemoved: job.duplicates,
      searchedFrom: from,
      searchedTo: to,
      recallsRead: recordsRead,
      sourcesNotChecked: failed.map((f) => `${f.source}: ${f.problem}`),
      note: 'A match is by text. Compare brand, model, dates and lot codes with the recall notice before you act. "no_match" does not show that a product is safe. Vehicles, meat, poultry and egg products are not covered. FDA data: https://open.fda.gov, updated weekly, not for emergency alerts.'
    }
  };
}
var run = (input, options) => check(readInput(input), options);
var FENCE = /^ {0,3}(`{3,}|~{3,})/;
var OPEN = "%% product-recall-check %%";
var CLOSE = "%% product-recall-check end %%";
var DELIMITER = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
var PRODUCT_COLUMNS = new Set(["name", "brand", "model", "upc"].flatMap((f) => COLUMNS[f]));
function splitRow(line) {
  const cells = [];
  let cell = "";
  const s = line.trim().replace(/^\|/, "");
  for (let i = 0; i < s.length; i += 1) {
    if (s[i] === "\\" && s[i + 1] === "|") {
      cell += "|";
      i += 1;
    } else if (s[i] === "|") {
      cells.push(cell.trim());
      cell = "";
    } else cell += s[i];
  }
  if (cell.trim()) cells.push(cell.trim());
  return cells;
}
function plain2(cell) {
  return cell.replace(/!?\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, page, alias2) => alias2 || page.replace(/^.*\//, "").replace(/#.*$/, "")).replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<br\s*\/?>/gi, " ").replace(/`([^`]*)`/g, "$1").replace(/(\*\*|__|~~|==)(.+?)\1/g, "$2").replace(/(^|\s)([*_])(\S(?:.*?\S)?)\2(?=\s|$)/g, "$1$3").replace(/\\([\\`*_{}[\]()#+\-.!|])/g, "$1").replace(/\s+/g, " ").trim();
}
function findTables(text) {
  const lines = text.split("\n").map((l) => l.replace(/\r$/, ""));
  const tables = [];
  let fence = null;
  let i = 0;
  if (lines[0] === "---") {
    const close = lines.indexOf("---", 1);
    if (close > 0) i = close + 1;
  }
  for (; i < lines.length; i += 1) {
    const mark = FENCE.exec(lines[i])?.[1];
    if (fence) {
      if (mark && mark[0] === fence[0] && mark.length >= fence.length && lines[i].trim() === mark) fence = null;
      continue;
    }
    if (mark) {
      fence = mark;
      continue;
    }
    if (lines[i] === OPEN) {
      const close = lines.indexOf(CLOSE, i);
      if (close > 0) {
        i = close;
        continue;
      }
    }
    if (!lines[i].includes("|") || !DELIMITER.test(lines[i + 1] ?? "")) continue;
    const header = splitRow(lines[i]).map(plain2);
    if (splitRow(lines[i + 1]).length !== header.length) continue;
    const start = i;
    const rows = [];
    i += 2;
    while (i < lines.length && lines[i].trim() && !FENCE.test(lines[i]) && lines[i].includes("|")) {
      rows.push(splitRow(lines[i]).map(plain2));
      i += 1;
    }
    i -= 1;
    const names = header.map(headerName);
    tables.push({ start, end: i, header, rows, usable: names.some((n) => PRODUCT_COLUMNS.has(n)) });
  }
  return tables;
}
function toSheet({ header, rows }) {
  const cell = (v) => {
    const s = String(v ?? "").replace(/\t/g, " ");
    return /["\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const width = header.length;
  const line = (r) => Array.from({ length: Math.max(width, 2) }, (_, n) => cell(r[n])).join("	");
  return [header, ...rows].map(line).join("\n");
}
var safe = (v, max = 120) => {
  const s = String(v ?? "").replace(/\s+/g, " ").trim();
  const short = s.length > max ? `${s.slice(0, max).trimEnd()}...` : s;
  return short.replace(/\bhttps?:\/\//gi, "").replace(/[\\`*_[\]<>|#~=$^!]/g, "\\$&").replace(/%%/g, "%\u200B%").replace(/&/g, "&amp;");
};
var LABEL = { match: "Match", possible_match: "Possible match", other_brand: "Other brand", no_match: "No match", not_checked: "Not checked" };
var link2 = (r) => {
  const number = safe(r.recallNumber ?? "record", 40);
  const url = String(r.url ?? "").trim().replace(/^https:\/+/, "https://");
  return /^https:\/\/[^\s()<>|]+$/.test(url) ? `[${number}](${url})` : number;
};
var amount = (r) => r.status === "match" && r.possibleMatches ? `${r.matches} + ${r.possibleMatches} possible` : String(r.matches || r.possibleMatches);
var wordsOf2 = (v) => new Set((String(v ?? "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).map((w) => w.replace(/s$/, "")));
var COMMON2 = /* @__PURE__ */ new Set(["and", "the", "with", "for", "set", "kid", "children", "girl", "boy", "brand"]);
function headline(r) {
  const title = wordsOf2(r.title);
  const product = [...wordsOf2(r.product)].filter((w) => !COMMON2.has(w));
  return !product.length || product.some((w) => title.has(w)) ? safe(r.title) : `${safe(r.title, 80)} (the record names this product: ${safe(r.product, 60)})`;
}
var NEW_SHOWN = 5;
var WRITINGS_SHOWN = 3;
var named = (list6) => list6.map((c) => `${safe(c.product, 60)} (${c.recalls.slice(0, NEW_SHOWN).map(link2).join(", ")}${c.recalls.length > NEW_SHOWN ? ` and ${c.recalls.length - NEW_SHOWN} more` : ""})`).join("; ");
function renderBlock(results, { checkedOn, changes = null, added = [], tables = 1 } = {}) {
  const list6 = results.filter((r) => ["match", "possible_match"].includes(r.status));
  const others = results.filter((r) => r.status === "other_brand").length;
  const quiet = results.filter((r) => r.status === "no_match").length + others;
  const missed = results.filter((r) => r.status === "not_checked");
  const { searchedFrom, searchedTo, sourcesChecked = [] } = results[0] ?? {};
  const out = [OPEN, "", `**Recall check, ${checkedOn ?? searchedTo}**`, ""];
  if (list6.length) {
    out.push("| Product | Result | Recalls | Newest | Recall |", "| --- | --- | --- | --- | --- |");
    for (const r of list6) {
      const top = r.recalls[0];
      const name = safe(r.name ?? r.model ?? r.upc ?? r.brand ?? r.id, 60);
      out.push(`| ${name} | ${LABEL[r.status]} | ${amount(r)} | ${top.date ?? ""} | ${link2(top)}: ${headline(top)} |`);
    }
    out.push("");
  }
  if (list6.some((r) => r.recallsFound > r.matches + r.possibleMatches)) out.push("Recalls of other brands are not in these numbers.", "");
  const written = new Map(list6.flatMap((r) => writingsOf(r.recalls)).map(([given, all]) => [`${safe(given, 60)} (${all.slice(0, WRITINGS_SHOWN).map((x) => `"${safe(x, 60)}"`).join(", ")}${all.length > WRITINGS_SHOWN ? ` and ${all.length - WRITINGS_SHOWN} more` : ""})`, 1]));
  if (written.size) out.push(`Also written another way in the recalls, and taken as the same name: ${[...written.keys()].join("; ")}.`, "");
  const forms = new Map(list6.flatMap((r) => formsOf(r.recalls)).map(([given, all]) => [`${safe(given, 60)} (${all.slice(0, WRITINGS_SHOWN).map((x) => `"${safe(x, 60)}"`).join(", ")}${all.length > WRITINGS_SHOWN ? ` and ${all.length - WRITINGS_SHOWN} more` : ""})`, 1]));
  if (forms.size) out.push(`The same name with another legal form or country, so it can be another company: ${[...forms.keys()].join("; ")}. Check it.`, "");
  const apart = new Map(list6.flatMap((r) => partsOf(r.recalls)).map(([given, all]) => [`${safe(given, 60)} (${all.slice(0, WRITINGS_SHOWN).map((x) => x.map((y) => `"${safe(y, 40)}"`).join(" and ")).join("; ")}${all.length > WRITINGS_SHOWN ? `; and ${all.length - WRITINGS_SHOWN} more` : ""})`, 1]));
  if (apart.size) out.push(`Not one name in the recall, but both parts are there: ${[...apart.keys()].join("; ")}.`, "");
  if (quiet) out.push(`${quiet} ${quiet === 1 ? "product" : "products"}: no recall of this product found${others ? ` (${others} with recalls of other brands)` : ""}.`, "");
  if (missed.length) out.push(`**Not checked:** ${missed.map((r) => safe(r.name ?? r.model ?? r.upc ?? r.id ?? `row ${r.position}`, 60)).join(", ")}. This does not mean that there is no recall.${missed.some((r) => r.warnings?.some((w) => w.startsWith(NOT_ENGLISH))) ? " The U.S. lists are in English: use the English product name." : ""}`, "");
  if (changes) out.push(changes.length ? `New since the last check: ${named(changes)}.` : "Nothing new since the last check.", "");
  if (added.length) out.push(`Also found now, because this version finds more than the last one: ${named(added)}.`, "");
  if (tables > 1) out.push(`**This note has ${tables} tables with a product column. Only the first one was checked.** Move the other tables to notes of their own to check them.`, "");
  out.push(`Searched ${searchedFrom} to ${searchedTo} in: ${sourcesChecked.join(", ") || "no source"}. A match is by text: compare brand, model and dates with the notice. "No match" does not show that a product is safe. Not for emergency alerts.`, "", CLOSE);
  return out.join("\n");
}
function writeBelow(text, table, block) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(/\r?\n/);
  let at = table.end + 1;
  while (at < lines.length && !lines[at].trim()) at += 1;
  if (lines[at] === OPEN) {
    const end = lines.findIndex((l, n) => n > at && (l === CLOSE || l === OPEN));
    if (end < 0 || lines[end] !== CLOSE) throw new Error("The end mark of the last result is missing in this note. Delete the old result and run the check again. The note was not changed.");
    lines.splice(at, end - at + 1, ...block.split("\n"));
  } else lines.splice(table.end + 1, 0, "", ...block.split("\n"), ...lines[table.end + 1]?.trim() ? [""] : []);
  return lines.join(eol);
}
var idOf = (r) => r.recallNumber ? `${r.source} ${r.recallNumber}` : `${r.source} ${r.date} ${r.title}`;
var productOf = (r) => JSON.stringify([r.name, r.brand, r.model, r.upc].map((v) => v?.toLowerCase() ?? null));
function compare(results, before) {
  const state = {};
  const changes = [];
  const added = [];
  for (const r of results) {
    const k = productOf(r);
    const old = before?.[k];
    if (r.sourcesNotChecked?.length) {
      if (old) state[k] = old;
      continue;
    }
    const hits = r.recalls.filter((x) => x.match !== "other_brand");
    const cutOff = r.recallsFound > r.recalls.length;
    state[k] = { ids: hits.map(idOf), newest: hits.map((x) => x.date ?? "").sort().at(-1) ?? "", ...cutOff ? {} : { all: true }, names: true, writings: true, apart: true, rules: 9 };
    if (!old) continue;
    const ids = new Set(old.ids);
    const known = { has: (id2, x) => ids.has(id2) || !x.recallNumber && ids.has(`${x.source} N/A`) && (x.date ?? "") <= old.newest };
    const complete = old.all || !cutOff && old.ids.length < 50;
    const missed = hits.filter((x) => (x.byAddedName && !old.names || (x.writtenAs?.length || x.apart) && !old.apart || (x.apart || x.withoutBrand) && !(old.rules >= 5) || x.byCompany && !(old.rules >= 6) || x.rule && !(old.rules >= x.rule)) && !known.has(idOf(x), x));
    if (missed.length) added.push({ product: r.name ?? r.model ?? r.upc ?? r.brand, recalls: missed });
    const fresh = hits.filter((x) => !known.has(idOf(x), x) && !missed.includes(x) && (complete || (x.date ?? "") > old.newest));
    if (fresh.length) changes.push({ product: r.name ?? r.model ?? r.upc ?? r.brand, recalls: fresh });
  }
  return { changes, added, state, first: !before };
}
var list5 = (v) => Array.isArray(v) ? v : v ? [v] : [];
var pick = (from, keys) => {
  const out = {};
  for (const k of keys) if (from?.[k] !== void 0 && from[k] !== null && from[k] !== "") out[k] = from[k];
  return out;
};
var put = (out, key, rows) => {
  const full = rows.filter((x) => Object.keys(x).length);
  if (full.length) out[key] = full;
};
var CPSC = ["RecallNumber", "RecallDate", "Title", "Description", "URL"];
var CPSC_LISTS = { Products: ["Name", "Model", "Type", "Description"], ProductUPCs: ["UPC"], Manufacturers: ["Name"], Importers: ["Name"], Distributors: ["Name"], Hazards: ["Name"], Remedies: ["Name"] };
var FDA = ["recall_number", "classification", "report_date", "recalling_firm", "product_description", "reason_for_recall", "code_info", "more_code_info"];
var FDA_LABEL = ["upc", "package_ndc", "product_ndc", "brand_name", "generic_name", "substance_name", "manufacturer_name"];
var FIELDS = { consumer: [...CPSC, ...Object.keys(CPSC_LISTS)], fda: [...FDA, "openfda"] };
var NEVER_EMPTY_DAYS2 = 60;
var blank = (v) => v === void 0 || v === null || String(v).trim() === "";
function slimCpsc(r) {
  if (blank(r?.RecallNumber)) return r;
  const out = pick(r, CPSC);
  for (const [key, fields] of Object.entries(CPSC_LISTS)) put(out, key, list5(r[key]).map((x) => pick(x, fields)));
  return out;
}
function slimFda(r) {
  if (!/\d/.test(r?.recall_number ?? "")) return r;
  const out = pick(r, FDA);
  const label = {};
  for (const k of FDA_LABEL) {
    const some = list5(r.openfda?.[k]);
    if (some.length) label[k] = some;
  }
  if (Object.keys(label).length) out.openfda = label;
  return out;
}
function slimBody(address, body) {
  const url = new URL(address);
  if (url.hostname === "www.saferproducts.gov") {
    if (!Array.isArray(body) || isCpscFault(body)) return null;
    const [from, to] = ["Start", "End"].map((k) => Date.parse(url.searchParams.get(`RecallDate${k}`)));
    return body.length || (to - from) / 864e5 < NEVER_EMPTY_DAYS2 ? body.map(slimCpsc) : null;
  }
  if (url.hostname !== "api.fda.gov" || !Array.isArray(body?.results) || !body.results.length) return null;
  const total = body.meta?.results?.total;
  const [skip, limit] = ["skip", "limit"].map((k) => Number(url.searchParams.get(k)) || 0);
  if (!Number.isInteger(total) || body.results.length < Math.min(limit, total - skip)) return null;
  return { meta: { results: { total } }, results: body.results.map(slimFda) };
}
var fetchFrom = (requestUrl2) => async (url, init = {}) => {
  const { signal } = init;
  const work = requestUrl2({ url: String(url), method: init.method ?? "GET", headers: { accept: "application/json", ...init.body ? { "content-type": "application/json" } : {} }, ...init.body ? { body: init.body } : {}, throw: false });
  const stop = signal && new Promise((_, no) => {
    const end = () => no(signal.reason);
    if (signal.aborted) end();
    else signal.addEventListener("abort", end, { once: true });
  });
  const r = await (stop ? Promise.race([work, stop]) : work);
  return { ok: r.status >= 200 && r.status < 300, status: r.status, text: async () => r.text };
};
var FORM = 3;
var LOAD_MS = 3e3;
var SAVE_MS = 500;
var dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
function remember(fetchImpl, { minutes = 360, now = Date.now, storage = null } = {}) {
  const kept = /* @__PURE__ */ new Map();
  const running = /* @__PURE__ */ new Map();
  let loaded = null;
  let saving = Promise.resolve();
  const usable = (e) => typeof e?.text === "string" && Number.isFinite(e.at) && dayOf(e.at) === dayOf(now()) && now() >= e.at && now() - e.at < minutes * 6e4;
  const answer = (text, status = 200) => ({ ok: status >= 200 && status < 300, status, text: async () => text });
  const load = async () => {
    if (!storage) return;
    try {
      let wait;
      const value = await Promise.race([storage.load(), new Promise((r) => {
        wait = setTimeout(r, LOAD_MS, null);
      })]).finally(() => clearTimeout(wait));
      if (value?.form !== FORM || !Array.isArray(value.lists)) return;
      for (const [url, e] of value.lists) if (typeof url === "string" && usable(e) && !kept.has(url)) {
        JSON.parse(e.text);
        kept.set(url, { at: e.at, text: e.text });
      }
    } catch {
    }
  };
  let timer = null;
  const save = () => {
    clearTimeout(timer);
    if (!timer) return saving;
    timer = null;
    const value = { form: FORM, lists: [...kept] };
    saving = saving.then(() => storage.save(value)).catch(() => {
    });
    return saving;
  };
  const saveSoon = () => {
    if (storage) {
      clearTimeout(timer);
      timer = setTimeout(save, SAVE_MS);
    }
  };
  const download = async (key, url, init) => {
    const r = await fetchImpl(url, init);
    const text = await r.text();
    if (!r.ok) return answer(text, r.status);
    let small2 = null;
    try {
      small2 = slimBody(key, JSON.parse(text));
    } catch {
    }
    if (!small2) return answer(text, r.status);
    for (const [k, e] of kept) if (!usable(e)) kept.delete(k);
    const slim = JSON.stringify(small2);
    kept.set(key, { at: now(), text: slim });
    saveSoon();
    return answer(slim);
  };
  const get = async (url, init = {}) => {
    if ((init.method ?? "GET").toUpperCase() !== "GET") return fetchImpl(url, init);
    const key = String(url);
    await (loaded ??= load());
    const hit = kept.get(key);
    if (usable(hit)) return answer(hit.text);
    if (!running.has(key)) running.set(key, download(key, url, init).finally(() => running.delete(key)));
    return running.get(key);
  };
  get.saved = save;
  return get;
}
function deviceStorage(name = "product-recall-check", idb = globalThis.indexedDB) {
  const open = () => new Promise((yes, no) => {
    const q = idb.open(name, 1);
    q.onupgradeneeded = () => q.result.createObjectStore("lists");
    q.onsuccess = () => yes(q.result);
    q.onerror = () => no(q.error);
  });
  const work = async (mode, act) => {
    const db = await open();
    try {
      return await new Promise((yes, no) => {
        const t = db.transaction("lists", mode);
        const q = act(t.objectStore("lists"));
        t.oncomplete = () => yes(q.result);
        t.onabort = () => no(t.error);
      });
    } finally {
      db.close();
    }
  };
  return { load: () => work("readonly", (s) => s.get("kept")), save: (value) => work("readwrite", (s) => s.put(value, "kept")), clear: () => work("readwrite", (s) => s.clear()) };
}
async function checkLicense(fetchImpl, { key, organizationId, benefitId, host = "https://api.polar.sh" }) {
  if (!key?.trim()) return "invalid";
  try {
    const r = await fetchImpl(`${host}/v1/customer-portal/license-keys/validate`, { method: "POST", body: JSON.stringify({ key: key.trim(), organization_id: organizationId, ...benefitId ? { benefit_id: benefitId } : {} }), signal: AbortSignal.timeout(15e3) });
    if (r.status === 200) return "valid";
    return r.status === 404 ? "invalid" : "unknown";
  } catch {
    return "unknown";
  }
}
var run2 = (input, options) => run(input, options).catch((e) => {
  throw new Error(e.message.replace(" and no product was charged", ""));
});
async function checkOne(product, options) {
  return (await run2({ products: [product] }, options)).results[0];
}
async function checkNote(text, { tableNumber = 0, before = null, input = {}, ...options } = {}) {
  const tables = findTables(text).filter((t) => t.usable);
  const table = tables[tableNumber];
  if (!table) throw new Error("No product table found in this note. The first row of the table must name a column, for example: name, brand, model or upc.");
  if (!table.rows.length) throw new Error("The product table has no rows.");
  const { results, summary } = await run2({ maxRecallsPerProduct: 1e5, ...input, productTable: toSheet(table) }, options);
  const { changes, added, state, first } = compare(results, before);
  const block = renderBlock(results, { changes: first ? null : changes, added, tables: tables.filter((t) => t.rows.length).length });
  return { text: writeBelow(text, table, block), block, results, summary, state, changes, added };
}

// src/format.js
var STATUS_LABEL = {
  match: "Match",
  possible_match: "Possible match",
  other_brand: "Other brand",
  no_match: "No match",
  not_checked: "Not checked"
};
function isHttpsUrl(url) {
  if (typeof url !== "string" || url.length > 2048) return false;
  if (/[\s"'<>()\[\]\\`\u0000-\u001f\u007f]/.test(url)) return false;
  return /^https:\/\/[A-Za-z0-9._~:\/?#@!$&*+,;=%-]+$/.test(url);
}
function recallUrl(url) {
  if (typeof url !== "string") return null;
  const fixed = url.trim().replace(/^https:\/+/, "https://");
  return isHttpsUrl(fixed) ? fixed : null;
}
function displayName(result) {
  const r = result ?? {};
  const v = r.name ?? r.model ?? r.upc ?? r.brand ?? r.id;
  const s = String(v ?? "").replace(/\s+/g, " ").trim();
  return s || "product";
}
function firstProductLine(text) {
  return String(text ?? "").split(/\r?\n/).map((s) => s.trim()).find(Boolean) ?? "";
}
function calloutKind(status) {
  if (status === "match" || status === "possible_match") return "warning";
  if (status === "no_match") return "success";
  return "note";
}
function hasParts(r) {
  return Boolean(r) && r.matches !== void 0 && r.matches !== null && r.possibleMatches !== void 0 && r.possibleMatches !== null;
}
function recallCount(r) {
  if (!hasParts(r)) {
    const n = Number(r?.recallsFound);
    return Number.isFinite(n) ? String(n) : "";
  }
  const matches = Number(r.matches) || 0;
  const possible = Number(r.possibleMatches) || 0;
  if (possible > 0) return matches > 0 || r.status === "match" ? `${matches} + ${possible} possible` : `${possible} possible`;
  return String(matches);
}
function recallTotal(r) {
  if (hasParts(r)) return (Number(r.matches) || 0) + (Number(r.possibleMatches) || 0);
  const n = Number(r?.recallsFound);
  return Number.isFinite(n) ? n : 0;
}
function otherBrandExcluded(r) {
  if (!hasParts(r)) return false;
  const found = Number(r?.recallsFound);
  if (!Number.isFinite(found)) return false;
  return found > (Number(r.matches) || 0) + (Number(r.possibleMatches) || 0);
}
var COMMON_WORDS = /* @__PURE__ */ new Set(["and", "the", "with", "for", "set", "kid", "children", "girl", "boy", "brand"]);
function wordsOf3(text) {
  const out = /* @__PURE__ */ new Set();
  for (const m of String(text ?? "").toLowerCase().matchAll(/[\p{L}\p{N}]{3,}/gu)) out.add(m[0].replace(/s$/, ""));
  return out;
}
function titleNamesProduct(rec) {
  const title = wordsOf3(rec?.title);
  const product = [...wordsOf3(rec?.product)].filter((w) => !COMMON_WORDS.has(w));
  if (!product.length) return true;
  return product.some((w) => title.has(w));
}
function plainRecallTitle(rec) {
  const title = String(rec?.title ?? "").replace(/\s+/g, " ").trim();
  const product = String(rec?.product ?? "").replace(/\s+/g, " ").trim();
  if (!title) return product || "";
  if (!product || titleNamesProduct(rec)) return title;
  return `${title} (record names this product: ${product})`;
}
function buildCallout(result) {
  const r = result ?? {};
  const name = safe(displayName(r), 60);
  const status = r.status;
  const lines = [`> [!${calloutKind(status)}] Recall check: ${name}`];
  if (status === "match" || status === "possible_match") {
    const count = recallCount(r) || String(r.recalls?.length ?? 0);
    lines.push(`> **${STATUS_LABEL[status]}**: ${count} recall(s) found.`);
    if (otherBrandExcluded(r)) lines.push("> Recalls of other brands are not counted.");
    const list6 = Array.isArray(r.recalls) ? r.recalls.slice(0, 5) : [];
    for (const rec of list6) {
      const number = safe(rec?.recallNumber ?? "record", 40);
      const url = recallUrl(rec?.url);
      const ref = url ? `[${number}](${url})` : number;
      let line = `> - ${ref} (${safe(rec?.date ?? "date unknown", 20)}): ${headline(rec)}`;
      if (rec?.reason) line += `; Reason: ${safe(rec.reason, 160)}`;
      if (rec?.remedy) line += `; Remedy: ${safe(rec.remedy, 80)}`;
      lines.push(line);
    }
    const shown = list6.length;
    const total = Math.max(recallTotal(r), shown);
    if (total > shown && shown > 0) lines.push(`> - ...and ${safe(String(total - shown), 10)} more.`);
  } else if (status === "other_brand") {
    lines.push("> **Other brand**: only recalls of other brands matched the search text. Check the official notices before you act.");
  } else if (status === "not_checked") {
    lines.push(`> **Not checked**: ${r.sourcesNotChecked?.length ? "the recall list could not be read." : safe(r.warnings?.[0] ?? "there was nothing to search for.", 300)} This does not mean that there is no recall.`);
  } else {
    lines.push('> **No match**: no recall of this product found in the searched period. "No match" does not show that a product is safe.');
  }
  const warnings = Array.isArray(r.warnings) ? r.warnings.map((w) => String(w ?? "")).filter(Boolean) : [];
  if (status !== "not_checked") {
    for (const w of warnings.slice(0, 3)) lines.push(`> Note: ${safe(w, 300)}`);
    if (warnings.length > 3) lines.push(`> Note: ...and ${safe(String(warnings.length - 3), 10)} more.`);
  }
  if (r.searchedFrom && r.searchedTo) {
    const lists = Array.isArray(r.sourcesChecked) && r.sourcesChecked.length ? safe(r.sourcesChecked.join(", "), 160) : "no source";
    lines.push(`> Searched ${safe(r.searchedFrom, 12)} to ${safe(r.searchedTo, 12)} (${lists}).`);
  }
  lines.push("> A match is by text: compare brand, model and dates with the official notice. Not medical or legal advice.");
  return lines.join("\n");
}
function padBefore(before) {
  const text = String(before ?? "");
  if (!text) return "";
  if (text.endsWith("\n\n")) return "";
  if (text.endsWith("\n")) return "\n";
  return "\n\n";
}
function padAfter(after) {
  const text = String(after ?? "");
  if (!text) return "";
  if (text.startsWith("\n\n")) return "";
  if (text.startsWith("\n")) return "\n";
  return "\n\n";
}
function wrapCallout(callout, before, after) {
  return `${padBefore(before)}${callout}${padAfter(after)}`;
}

// src/render.js
function make(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== void 0) node.textContent = text;
  return node;
}
function appendLinkOrText(parent, url, text) {
  const doc = parent.ownerDocument;
  const href = recallUrl(url);
  if (href) {
    const a = doc.createElement("a");
    a.className = "prc-link";
    a.setAttribute("href", href);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    a.textContent = text;
    parent.appendChild(a);
    return a;
  }
  const span = make(doc, "span", "prc-recall-number", text);
  parent.appendChild(span);
  return span;
}
function renderResultTo(container, result) {
  const doc = container.ownerDocument;
  const r = result ?? {};
  container.textContent = "";
  const card = make(doc, "div", "prc-result");
  card.appendChild(make(doc, "h3", "prc-result-name", displayName(r)));
  const status = String(r.status ?? "not_checked");
  card.appendChild(make(doc, "div", "prc-status prc-status-" + status.replace(/[^a-z_]/g, ""), STATUS_LABEL[status] ?? status));
  const meta = [];
  if (r.searchedFrom && r.searchedTo) meta.push(`Searched ${r.searchedFrom} to ${r.searchedTo}`);
  if (Array.isArray(r.sourcesChecked) && r.sourcesChecked.length) meta.push(`Lists: ${r.sourcesChecked.join(", ")}`);
  if (Array.isArray(r.sourcesNotChecked) && r.sourcesNotChecked.length) meta.push(`Could not be read: ${r.sourcesNotChecked.join(", ")}`);
  if (meta.length) card.appendChild(make(doc, "div", "prc-meta", meta.join(" \xB7 ")));
  if (Array.isArray(r.warnings) && r.warnings.length) {
    const ul = make(doc, "ul", "prc-warnings");
    for (const w of r.warnings) ul.appendChild(make(doc, "li", "", String(w)));
    card.appendChild(ul);
  }
  if (status === "match" || status === "possible_match") {
    const parts2 = recallCount(r);
    let line = `${STATUS_LABEL[status]}: ${parts2} recall(s) found.`;
    if (otherBrandExcluded(r)) line += " Recalls of other brands are not counted.";
    card.appendChild(make(doc, "p", "prc-count", line));
  } else if (status === "no_match") {
    card.appendChild(make(doc, "p", "prc-quiet", 'No recall of this product found in the searched period. "No match" does not show that a product is safe.'));
  } else if (status === "not_checked") {
    card.appendChild(make(doc, "p", "prc-quiet", (r.sourcesNotChecked?.length ? "The recall list could not be read, so this product was not checked." : "This product was not checked, for the reason above.") + " This does not mean that there is no recall."));
  } else if (status === "other_brand") {
    card.appendChild(make(doc, "p", "prc-quiet", "Only recalls of other brands matched the search text. Check the official notices before you act."));
  }
  const recalls = Array.isArray(r.recalls) ? r.recalls : [];
  if (recalls.length) {
    const ol = make(doc, "ol", "prc-recalls");
    for (const rec of recalls.slice(0, 10)) {
      const li = make(doc, "li", "prc-recall");
      const head2 = make(doc, "div", "prc-recall-head");
      appendLinkOrText(head2, rec?.url, String(rec?.recallNumber ?? "record"));
      head2.appendChild(doc.createTextNode(` (${String(rec?.date ?? "date unknown")})`));
      li.appendChild(head2);
      li.appendChild(make(doc, "div", "prc-recall-title", plainRecallTitle(rec)));
      const detail = [];
      if (rec?.source) detail.push(String(rec.source));
      if (rec?.reason) detail.push(`Reason: ${rec.reason}`);
      if (rec?.remedy) detail.push(`Remedy: ${rec.remedy}`);
      if (rec?.match === "other_brand") detail.push("Other brand");
      if (detail.length) li.appendChild(make(doc, "div", "prc-recall-detail", detail.join(" \xB7 ")));
      ol.appendChild(li);
    }
    card.appendChild(ol);
    const found = Math.max(recallTotal(r), recalls.length);
    if (recalls.length > 10 || found > recalls.length) {
      card.appendChild(make(doc, "p", "prc-muted", `Showing ${Math.min(recalls.length, 10)} of ${found} recalls.`));
    }
  }
  card.appendChild(make(doc, "p", "prc-disclaimer", "A match is by text: compare brand, model and dates with the official notice. Not medical or legal advice. Sources: CPSC (www.saferproducts.gov), openFDA (api.fda.gov)."));
  container.appendChild(card);
  return card;
}
function renderResultsTo(container, results, changes = null) {
  const doc = container.ownerDocument;
  container.textContent = "";
  const list6 = Array.isArray(results) ? results : [];
  container.appendChild(make(doc, "h3", "prc-view-title", "Product Recall Check"));
  if (!list6.length) {
    container.appendChild(make(doc, "p", "prc-muted", 'No results yet. Run "Check selected product for recalls" or "Check product recall" from the command palette.'));
    return container;
  }
  const freshByName = /* @__PURE__ */ new Map();
  for (const c of Array.isArray(changes) ? changes : []) {
    const key = String(c?.product ?? "");
    const set = freshByName.get(key) ?? /* @__PURE__ */ new Set();
    for (const rec of c?.recalls ?? []) set.add(String(rec?.recallNumber ?? `${rec?.date} ${rec?.title}`));
    freshByName.set(key, set);
  }
  const table = make(doc, "table", "prc-table");
  const thead = make(doc, "thead");
  const headRow = make(doc, "tr");
  for (const h of ["Product", "Result", "Recalls", "Newest", "Recall"]) headRow.appendChild(make(doc, "th", h === "Result" ? "prc-status" : "", h));
  thead.appendChild(headRow);
  table.appendChild(thead);
  const tbody = make(doc, "tbody");
  let anyOtherBrand = false;
  for (const r of list6) {
    const tr = make(doc, "tr");
    const status = String(r?.status ?? "not_checked");
    const name = displayName(r);
    const fresh = freshByName.get(String(r?.name ?? r?.model ?? r?.upc ?? r?.brand ?? "")) ?? null;
    const nameCell = make(doc, "td", "prc-cell-name", name);
    const isNew = (x) => Boolean(fresh) && x?.match !== "other_brand" && fresh.has(String(x?.recallNumber ?? `${x?.date} ${x?.title}`));
    if ((Array.isArray(r?.recalls) ? r.recalls : []).some(isNew)) {
      nameCell.insertBefore(make(doc, "span", "prc-new-badge", "[NEW]"), nameCell.firstChild);
    }
    tr.appendChild(nameCell);
    tr.appendChild(make(doc, "td", "prc-status prc-status-" + status.replace(/[^a-z_]/g, ""), STATUS_LABEL[status] ?? status));
    tr.appendChild(make(doc, "td", "prc-cell-count", recallCount(r)));
    const top = (Array.isArray(r?.recalls) ? r.recalls : [])[0];
    tr.appendChild(make(doc, "td", "prc-cell-date", String(top?.date ?? "")));
    if (otherBrandExcluded(r)) anyOtherBrand = true;
    const td = make(doc, "td", "prc-cell-recall");
    if (top) {
      const isFresh = isNew(top);
      if (isFresh) td.appendChild(make(doc, "span", "prc-new-badge", "[NEW]"));
      appendLinkOrText(td, top?.url, String(top?.recallNumber ?? "record"));
      td.appendChild(doc.createTextNode(`: ${plainRecallTitle(top)}`));
      const total = Math.max(recallTotal(r), Array.isArray(r?.recalls) ? r.recalls.length : 1);
      const extra = total - 1;
      if (extra > 0) td.appendChild(make(doc, "span", "prc-muted", ` (+${extra} more)`));
    } else {
      td.textContent = "-";
    }
    tr.appendChild(td);
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  const wrap = make(doc, "div", "prc-table-wrap");
  wrap.appendChild(table);
  container.appendChild(wrap);
  if (anyOtherBrand) {
    container.appendChild(make(doc, "p", "prc-muted", "Recalls of other brands are not counted in these numbers."));
  }
  const warnings = [];
  for (const r of list6) {
    for (const w of Array.isArray(r?.warnings) ? r.warnings : []) {
      if (w) warnings.push(`${displayName(r)}: ${String(w)}`);
    }
  }
  if (warnings.length) {
    const ul = make(doc, "ul", "prc-warnings");
    for (const line of warnings) ul.appendChild(make(doc, "li", "", line));
    container.appendChild(ul);
  }
  const first = list6[0];
  if (first?.searchedFrom && first?.searchedTo) {
    container.appendChild(make(doc, "p", "prc-disclaimer", `Searched ${first.searchedFrom} to ${first.searchedTo}. A match is by text: compare brand, model and dates with the official notice. "No match" does not show that a product is safe.`));
  }
  return container;
}

// src/main.js
var VIEW_TYPE = "product-recall-check-view";
var POLAR_ORGANIZATION_ID = "b5360dc5-21de-4c78-89c8-30ce9f2c13d1";
var POLAR_BENEFIT_ID = "d0ab9a4c-6f7d-4463-a49c-ef7488fb4a45";
var POLAR_CHECKOUT_URL = "https://buy.polar.sh/polar_cl_plBFTbsO85uwBj34BWSl37xtD5rTUtPBEvDSu12gtqp";
var PRO_BUY_LABEL = "Buy Pro \u2014 $12";
var PRO_PRICE_LINE = "$12 USD, one-time payment, no subscription. Polar is the merchant of record. 14-day refund, no reason needed.";
var PRO_UPSELL = {
  noKey: {
    lead: "Product Recall Check Pro is locked. Checking a whole product table in the current note is a Pro feature.",
    detail: "Enter your license key in Settings \u2192 Product Recall Check, or buy Pro below. The free checks stay free."
  },
  invalid: {
    lead: "Product Recall Check Pro is locked: the license key was not accepted.",
    detail: "Check for a missing character, and that it is a key for Product Recall Check Pro. A refunded key no longer works. Enter the key again in Settings \u2192 Product Recall Check, or buy Pro below."
  },
  unknown: {
    lead: "Product Recall Check Pro is locked: the license could not be verified.",
    detail: "This is usually a network or server error. Try again later, or check your key in Settings \u2192 Product Recall Check. Need a key? Buy Pro below."
  },
  autoRecheck: {
    lead: "Automatic re-check is a Pro feature.",
    detail: "It runs only with a Polar license key. Add your key in Settings \u2192 Product Recall Check, or buy Pro below."
  }
};
var PRO_HINT_MODAL = "Checking a whole product table? Product Recall Check Pro checks it in one run \u2014 $12 one-time.";
var PRO_HINT_SIDEBAR_EMPTY = "Have a whole product table in a note? Product Recall Check Pro checks it in one run \u2014 $12 one-time.";
var PRO_HINT_SIDEBAR_RESULTS = "Checking several products? Product Recall Check Pro checks a whole product table in the current note \u2014 $12 one-time.";
function appendBuyLink(parent) {
  if (!parent || typeof parent.appendChild !== "function") return null;
  const doc = parent.ownerDocument ?? document;
  parent.appendChild(doc.createTextNode(" "));
  const link3 = doc.createElement("a");
  link3.className = "prc-pro-link";
  link3.setAttribute("href", POLAR_CHECKOUT_URL);
  link3.setAttribute("target", "_blank");
  link3.setAttribute("rel", "noopener noreferrer");
  link3.textContent = PRO_BUY_LABEL;
  parent.appendChild(link3);
  return link3;
}
function proHintLine(doc, text, className = "prc-pro-hint") {
  const p = doc.createElement("p");
  p.className = className;
  p.appendChild(doc.createTextNode(text));
  appendBuyLink(p);
  return p;
}
var GRACE_DAYS = 14;
var GRACE_MS = GRACE_DAYS * 24 * 60 * 60 * 1e3;
var LICENSE_RECHECK_MS = 24 * 60 * 60 * 1e3;
var AUTO_RECHECK_MINUTES = 60;
var FETCH_TIMEOUT_MS = 6e4;
var LIST_STORAGE_NAME = "product-recall-check";
var LIST_MINUTES_DESKTOP = 360;
var LIST_MINUTES_MOBILE = 1440;
function listStorage() {
  try {
    if (!globalThis.indexedDB) return null;
    return deviceStorage(LIST_STORAGE_NAME);
  } catch {
    return null;
  }
}
function listCacheMinutes(mobile = Boolean(import_obsidian.Platform?.isMobile)) {
  return mobile ? LIST_MINUTES_MOBILE : LIST_MINUTES_DESKTOP;
}
function textAroundCursor(editor) {
  try {
    if (typeof editor?.getValue === "function" && typeof editor.getCursor === "function" && typeof editor.posToOffset === "function") {
      const value2 = String(editor.getValue() ?? "");
      const from = editor.posToOffset(editor.getCursor("from"));
      const to = editor.posToOffset(editor.getCursor("to"));
      if (Number.isInteger(from) && Number.isInteger(to) && from >= 0 && to >= from && to <= value2.length) {
        return { before: value2.slice(0, from), after: value2.slice(to) };
      }
    }
  } catch {
  }
  const selection = typeof editor?.getSelection === "function" ? String(editor.getSelection() ?? "") : "";
  const value = typeof editor?.getValue === "function" ? String(editor.getValue() ?? "") : "";
  const at = selection ? value.indexOf(selection) : -1;
  if (at >= 0) return { before: value.slice(0, at), after: value.slice(at + selection.length) };
  return null;
}
function createListCache(direct, { mobile, storage } = {}) {
  return remember(direct, {
    storage: storage === void 0 ? listStorage() : storage,
    minutes: listCacheMinutes(mobile)
  });
}
var DEFAULT_DATA = {
  settings: { licenseKey: "", autoRecheck: false },
  license: { status: "none", lastValidAt: 0, lastCheckedAt: 0 },
  notes: {}
};
function normalizeData(raw) {
  const data = raw && typeof raw === "object" ? raw : {};
  const settings = data.settings && typeof data.settings === "object" ? data.settings : {};
  const license = data.license && typeof data.license === "object" ? data.license : {};
  const notes = data.notes && typeof data.notes === "object" && !Array.isArray(data.notes) ? data.notes : {};
  return {
    settings: {
      licenseKey: typeof settings.licenseKey === "string" ? settings.licenseKey : DEFAULT_DATA.settings.licenseKey,
      autoRecheck: settings.autoRecheck === true
    },
    license: {
      status: ["valid", "invalid", "unknown", "none"].includes(license.status) ? license.status : "none",
      lastValidAt: Number.isFinite(license.lastValidAt) ? license.lastValidAt : 0,
      lastCheckedAt: Number.isFinite(license.lastCheckedAt) ? license.lastCheckedAt : 0
    },
    notes,
    lastAutoAt: Number.isFinite(data.lastAutoAt) ? data.lastAutoAt : 0
  };
}
function licenseState(data, now = Date.now()) {
  const lic = data?.license ?? {};
  if (lic.status === "valid") return "valid";
  if (lic.status === "invalid") return "invalid";
  if (lic.lastValidAt && now - lic.lastValidAt <= GRACE_MS) return "grace";
  return "locked";
}
function graceDaysLeft(data, now = Date.now()) {
  const last = data?.license?.lastValidAt ?? 0;
  if (!last) return 0;
  return Math.max(0, Math.ceil((last + GRACE_MS - now) / 864e5));
}
var ProductInputModal = class extends import_obsidian.Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
  }
  onOpen() {
    const doc = this.contentEl.ownerDocument;
    this.titleEl.textContent = "Check a product for recalls";
    this.contentEl.textContent = "";
    const info = doc.createElement("p");
    info.textContent = "Enter a product name, model number or UPC. Only the official recall lists are downloaded; what you type stays on this device.";
    this.contentEl.appendChild(info);
    const input = doc.createElement("input");
    input.type = "text";
    input.className = "prc-input";
    input.placeholder = "e.g. space heater, KX-200, 081131328947";
    this.contentEl.appendChild(input);
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "mod-cta";
    button.textContent = "Check";
    this.contentEl.appendChild(button);
    const submit = () => {
      const value = input.value.trim();
      if (!value) return;
      this.close();
      this.plugin.checkSingleProduct(value);
    };
    button.addEventListener("click", submit);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        submit();
      }
    });
    if (typeof input.focus === "function") input.focus();
  }
  onClose() {
    this.contentEl.textContent = "";
  }
};
var ProductResultModal = class extends import_obsidian.Modal {
  constructor(app, plugin, result) {
    super(app);
    this.plugin = plugin;
    this.result = result;
  }
  onOpen() {
    const doc = this.contentEl.ownerDocument;
    this.titleEl.textContent = "Recall check";
    this.contentEl.textContent = "";
    renderResultTo(this.contentEl, this.result);
    const actions = doc.createElement("div");
    actions.className = "prc-actions";
    const insert = doc.createElement("button");
    insert.type = "button";
    insert.className = "mod-cta";
    insert.textContent = "Insert callout";
    insert.addEventListener("click", () => {
      const inserted = this.plugin.insertCallout(this.result);
      if (inserted) this.close();
    });
    actions.appendChild(insert);
    const close = doc.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.addEventListener("click", () => this.close());
    actions.appendChild(close);
    this.contentEl.appendChild(actions);
    if (!this.plugin.isProUnlocked?.()) {
      this.contentEl.appendChild(proHintLine(doc, PRO_HINT_MODAL));
    }
  }
  onClose() {
    this.contentEl.textContent = "";
  }
};
var ProUpsellModal = class extends import_obsidian.Modal {
  constructor(app, plugin, reason = "noKey") {
    super(app);
    this.plugin = plugin;
    this.reason = reason;
  }
  onOpen() {
    const doc = this.contentEl.ownerDocument;
    const copy = PRO_UPSELL[this.reason] ?? PRO_UPSELL.noKey;
    this.titleEl.textContent = "Product Recall Check Pro";
    this.contentEl.textContent = "";
    const lead = doc.createElement("p");
    lead.className = "prc-pro-lead";
    lead.textContent = copy.lead;
    this.contentEl.appendChild(lead);
    const detail = doc.createElement("p");
    detail.textContent = copy.detail;
    this.contentEl.appendChild(detail);
    const price = doc.createElement("p");
    price.className = "prc-muted";
    price.textContent = PRO_PRICE_LINE;
    this.contentEl.appendChild(price);
    const actions = doc.createElement("div");
    actions.className = "prc-actions";
    const buy = doc.createElement("a");
    buy.className = "prc-buy-link prc-pro-link prc-pro-buy";
    buy.setAttribute("href", POLAR_CHECKOUT_URL);
    buy.setAttribute("target", "_blank");
    buy.setAttribute("rel", "noopener noreferrer");
    buy.textContent = PRO_BUY_LABEL;
    actions.appendChild(buy);
    const settings = doc.createElement("button");
    settings.type = "button";
    settings.textContent = "Open settings";
    settings.addEventListener("click", () => {
      this.plugin.openSettings?.();
      this.close();
    });
    actions.appendChild(settings);
    const close = doc.createElement("button");
    close.type = "button";
    close.textContent = "Close";
    close.addEventListener("click", () => this.close());
    actions.appendChild(close);
    this.contentEl.appendChild(actions);
  }
  onClose() {
    this.contentEl.textContent = "";
  }
};
var RecallResultsView = class extends import_obsidian.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE;
  }
  getDisplayText() {
    return "Product Recall Check";
  }
  getIcon() {
    return "shield-check";
  }
  async onOpen() {
    this.render();
  }
  async onClose() {
    this.contentEl.textContent = "";
  }
  render() {
    renderResultsTo(this.contentEl, this.plugin.lastResults, this.plugin.lastChanges);
    if (!this.plugin.isProUnlocked?.()) {
      const hasResults = Array.isArray(this.plugin.lastResults) && this.plugin.lastResults.length > 0;
      const text = hasResults ? PRO_HINT_SIDEBAR_RESULTS : PRO_HINT_SIDEBAR_EMPTY;
      this.contentEl.appendChild(proHintLine(this.contentEl.ownerDocument, text));
    }
  }
};
var ProductRecallCheckSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    const doc = containerEl.ownerDocument;
    containerEl.textContent = "";
    const heading = (text) => {
      const h = doc.createElement("h3");
      h.className = "prc-settings-heading";
      h.textContent = text;
      containerEl.appendChild(h);
      return h;
    };
    heading("Pro license");
    const buy = new import_obsidian.Setting(containerEl).setName("Buy Product Recall Check Pro \u2014 $12 one-time").setDesc("One-time payment of $12 USD, no subscription. Polar is the merchant of record. The free features stay free.");
    const buyLink = doc.createElement("a");
    buyLink.href = POLAR_CHECKOUT_URL;
    buyLink.textContent = "Buy via Polar";
    buyLink.setAttribute("target", "_blank");
    buyLink.setAttribute("rel", "noopener noreferrer");
    buyLink.className = "prc-buy-link";
    buy.controlEl.appendChild(buyLink);
    new import_obsidian.Setting(containerEl).setName("Polar license key").setDesc("The key from your Polar customer portal (Product Recall Check Pro, $12 one-time, no subscription; Polar is the merchant of record). It is stored in this vault's plugin data (data.json). Remove it before you share or publish the whole vault folder.").addText((text) => text.setPlaceholder("Enter your license key").setValue(this.plugin.data.settings.licenseKey).onChange(async (value) => {
      this.plugin.data.settings.licenseKey = String(value ?? "").trim();
      await this.plugin.save();
    }));
    new import_obsidian.Setting(containerEl).setName("Verify license").setDesc(this.plugin.licenseSummary()).addButton((button) => button.setButtonText("Verify").setCta().onClick(async () => {
      await this.plugin.verifyLicenseKey();
      this.display();
    }));
    new import_obsidian.Setting(containerEl).setName("Re-check saved notes automatically (Pro)").setDesc("Pro only: needs a Polar license key. Off by default, and no request is made until you turn it on. When on, the plugin re-checks notes that were already checked, at most once an hour, and only while Obsidian is open. A new recall stays marked as new in the note until you run the table check yourself. A note that is open in a tab is not changed; you get a message instead.").addToggle((toggle) => toggle.setValue(this.plugin.data.settings.autoRecheck).onChange(async (value) => {
      const on = value === true;
      this.plugin.data.settings.autoRecheck = on;
      await this.plugin.save();
      this.plugin.configureAutoRecheck();
      if (on && !this.plugin.isProUnlocked()) this.plugin.showProNotice("autoRecheck");
    }));
    heading("Cache");
    new import_obsidian.Setting(containerEl).setName("Cached recall lists").setDesc("Downloaded CPSC and FDA lists are kept on this device, outside the vault (about 2.5 MB): for up to 6 hours on desktop and 24 hours on mobile. Clear them to download fresh lists on the next check.").addButton((button) => button.setButtonText("Clear cache").onClick(() => {
      this.plugin.clearCache();
      new import_obsidian.Notice("Cached recall lists cleared.");
    }));
    const info = doc.createElement("div");
    info.className = "prc-settings-info";
    const lines = [
      "Network: the plugin downloads recall lists from www.saferproducts.gov (CPSC) and api.fda.gov (FDA) and matches them on this device. A slim copy of the lists is stored on this device only, outside the vault; product names, UPCs and notes are not sent anywhere and are not stored. With Pro, the license key is sent to api.polar.sh when you press Verify, each time you run the Pro table check, and about once a day while automatic re-checking is on. Nothing is downloaded when the plugin loads.",
      "No account, no telemetry.",
      'Disclaimer: "No match" does not show that a product is safe. A match is by text: compare brand, model, dates and lot codes with the official notice. Vehicles, meat, poultry and egg products are not covered. Not medical or legal advice. Not for emergency alerts.'
    ];
    for (const line of lines) {
      const p = doc.createElement("p");
      p.textContent = line;
      info.appendChild(p);
    }
    containerEl.appendChild(info);
  }
};
var ProductRecallCheckPlugin = class extends import_obsidian.Plugin {
  async onload() {
    this.data = normalizeData(await this.loadData());
    this.lastResults = [];
    this.lastChanges = null;
    this.autoTimer = null;
    this.autoRunning = false;
    this.sourceView = null;
    this.lastMarkdownView = null;
    this.directFetch = fetchFrom(import_obsidian.requestUrl);
    this.listStorage = listStorage();
    this.lists = createListCache(this.directFetch, { storage: this.listStorage });
    this.fetchImpl = this.lists;
    this.addCommand({
      id: "check-selected-product",
      name: "Check selected product for recalls",
      callback: () => this.checkSelectedProduct()
    });
    this.addCommand({
      id: "check-product",
      name: "Check product recall",
      callback: () => {
        new ProductInputModal(this.app, this).open();
      }
    });
    this.addCommand({
      id: "check-product-table-pro",
      name: "Check product table in current note (Pro)",
      callback: () => this.checkTableInActiveNote()
    });
    this.registerView(VIEW_TYPE, (leaf) => new RecallResultsView(leaf, this));
    this.addRibbonIcon("shield-check", "Product Recall Check: open results", () => {
      this.activateView();
    });
    this.addSettingTab(new ProductRecallCheckSettingTab(this.app, this));
    const workspace = this.app.workspace;
    if (typeof workspace.on === "function") {
      this.registerEvent(workspace.on("active-leaf-change", (leaf) => {
        const view = leaf?.view;
        if (view && view.editor && typeof view.getViewType === "function" && view.getViewType() === "markdown") {
          this.lastMarkdownView = view;
        }
      }));
    }
    if (typeof this.app.vault?.on === "function") {
      this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
        void this.moveNoteState(oldPath, file.path);
      }));
    }
    this.configureAutoRecheck();
  }
  onunload() {
    if (this.autoTimer !== null) {
      window.clearInterval(this.autoTimer);
      this.autoTimer = null;
    }
    if (this.lists && typeof this.lists.saved === "function") void this.lists.saved();
    this.app.workspace.detachLeavesOfType(VIEW_TYPE);
    this.lastResults = [];
    this.lastChanges = null;
    this.sourceView = null;
    this.lastMarkdownView = null;
  }
  async save() {
    await this.saveData(this.data);
  }
  configureAutoRecheck() {
    if (this.autoTimer !== null) {
      window.clearInterval(this.autoTimer);
      this.autoTimer = null;
    }
    if (this.data.settings.autoRecheck) {
      this.autoTimer = window.setInterval(() => {
        if (Math.abs(Date.now() - (this.data.lastAutoAt ?? 0)) < AUTO_RECHECK_MINUTES * 60 * 1e3) return;
        this.runAutoRecheck();
      }, 5 * 60 * 1e3);
      this.registerInterval(this.autoTimer);
    }
  }
  clearCache() {
    const previous = this.lists;
    const stored = this.listStorage ?? listStorage();
    const cleared = Promise.resolve().then(() => previous && typeof previous.saved === "function" ? previous.saved() : void 0).then(() => stored && typeof stored.clear === "function" ? stored.clear() : void 0).catch(() => {
    });
    this.directFetch = fetchFrom(import_obsidian.requestUrl);
    this.listStorage = stored;
    if (stored) {
      const gated = {
        load: () => cleared.then(() => stored.load()),
        save: (value) => cleared.then(() => stored.save(value)),
        clear: () => cleared.then(() => stored.clear())
      };
      this.lists = createListCache(this.directFetch, { storage: gated });
    } else {
      this.lists = createListCache(this.directFetch, { storage: null });
    }
    this.fetchImpl = this.lists;
  }
  licenseState() {
    return licenseState(this.data);
  }
  isProUnlocked() {
    const state = this.licenseState();
    return state === "valid" || state === "grace";
  }
  // Opens this plugin's settings tab (Obsidian's settings window).
  openSettings() {
    const setting = this.app?.setting;
    if (!setting || typeof setting.open !== "function") return;
    setting.open();
    if (typeof setting.openTabById === "function") setting.openTabById(this.manifest?.id ?? "product-recall-check");
  }
  // A static Notice with the bundled buy link (for the Pro toggle turned on without a key).
  showProNotice(reason = "autoRecheck") {
    const copy = PRO_UPSELL[reason] ?? PRO_UPSELL.autoRecheck;
    const notice = new import_obsidian.Notice(`${copy.lead} ${copy.detail} ${PRO_PRICE_LINE}`, 1e4);
    const link3 = appendBuyLink(notice?.messageEl);
    if (link3) link3.className = "prc-pro-link prc-notice-link";
    return notice;
  }
  licenseSummary() {
    const state = this.licenseState();
    const lic = this.data.license;
    if (state === "valid") {
      const when = lic.lastCheckedAt ? new Date(lic.lastCheckedAt).toISOString().slice(0, 10) : "";
      return when ? `License: valid (last checked ${when}).` : "License: valid.";
    }
    if (state === "grace") {
      return `License: the license server could not be reached. Pro stays unlocked for ${graceDaysLeft(this.data)} more day(s) (offline grace period).`;
    }
    if (state === "invalid") return "License: the key was not accepted. Check for a missing character, and that it is a key for Product Recall Check Pro. A refunded key no longer works. Pro features are locked; the free check still works.";
    if (lic.status === "unknown") return "License: could not be verified (network or server error). Pro is locked.";
    return "License: not verified. Enter your Polar license key and press Verify.";
  }
  async verifyLicenseKey() {
    const key = (this.data.settings.licenseKey ?? "").trim();
    const now = Date.now();
    if (typeof this.directFetch !== "function") this.directFetch = fetchFrom(import_obsidian.requestUrl);
    const status = await checkLicense(this.directFetch, {
      key,
      organizationId: POLAR_ORGANIZATION_ID,
      benefitId: POLAR_BENEFIT_ID
    });
    this.data.license.lastCheckedAt = now;
    if (status === "valid") {
      this.data.license.status = "valid";
      this.data.license.lastValidAt = now;
    } else if (status === "invalid") {
      this.data.license.status = "invalid";
    } else {
      this.data.license.status = "unknown";
    }
    await this.save();
    return status;
  }
  getActiveNoteSource() {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (view && view.file && view.editor) return { file: view.file, view };
    if (view && view.file && !view.editor) return { file: view.file, view: null };
    const file = this.app.workspace.getActiveFile?.() ?? null;
    return file ? { file, view: null } : null;
  }
  async readSourceText(source) {
    if (source.view && source.view.editor) return source.view.editor.getValue();
    return this.app.vault.read(source.file);
  }
  async writeSourceText(source, text) {
    if (source.view && source.view.editor) source.view.editor.setValue(text);
    else await this.app.vault.modify(source.file, text);
  }
  // The note the check was started from. While the result modal is open the user may click the
  // sidebar, and the active leaf is then the sidebar view instead of a Markdown view.
  captureSourceView() {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    this.sourceView = view && view.editor ? view : null;
    if (this.sourceView) this.lastMarkdownView = this.sourceView;
  }
  isMarkdownView(view) {
    return Boolean(view) && Boolean(view.editor) && typeof view.getViewType === "function" && view.getViewType() === "markdown";
  }
  isViewAttached(view) {
    if (!view || !view.editor) return false;
    if (!view.leaf) return true;
    const leaves = this.app.workspace.getLeavesOfType?.("markdown") ?? [];
    return leaves.some((leaf) => leaf === view.leaf || leaf?.view === view);
  }
  // The view whose editor receives the callout: the active note, else the note the check started
  // from, else the last active note, else the most recent Markdown leaf that has an editor.
  findInsertionView() {
    const workspace = this.app.workspace;
    const active = workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (active && active.editor) return active;
    if (this.isViewAttached(this.sourceView)) return this.sourceView;
    if (this.isViewAttached(this.lastMarkdownView)) return this.lastMarkdownView;
    const recent = typeof workspace.getMostRecentLeaf === "function" ? workspace.getMostRecentLeaf() : null;
    if (this.isMarkdownView(recent?.view)) return recent.view;
    const leaves = workspace.getLeavesOfType?.("markdown") ?? [];
    for (let i = leaves.length - 1; i >= 0; i -= 1) {
      const view = leaves[i]?.view;
      if (view && view.editor) return view;
    }
    return null;
  }
  async checkSelectedProduct() {
    this.captureSourceView();
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    const selected = view?.editor?.getSelection?.() ?? "";
    if (String(selected).trim()) return this.checkSingleProduct(selected);
    new ProductInputModal(this.app, this).open();
    return null;
  }
  // Free: one product, by name, model or UPC.
  async checkSingleProduct(raw) {
    this.captureSourceView();
    const product = firstProductLine(raw);
    if (!product) {
      new import_obsidian.Notice("Type a product name, model or UPC to check.");
      return null;
    }
    new import_obsidian.Notice(`Checking "${product}" against the official CPSC and FDA recall lists...`);
    try {
      const result = await checkOne(product, { fetch: this.fetchImpl, now: Date.now(), timeoutMs: FETCH_TIMEOUT_MS });
      this.lastResults = [result];
      this.lastChanges = null;
      this.refreshView();
      new ProductResultModal(this.app, this, result).open();
      return result;
    } catch (error) {
      new import_obsidian.Notice(`Recall check failed: ${error?.message ?? String(error)}`, 8e3);
      return null;
    }
  }
  // Pro: the first product table of the active note.
  async checkTableInActiveNote() {
    if (!(this.data.settings.licenseKey ?? "").trim()) {
      new ProUpsellModal(this.app, this, "noKey").open();
      return null;
    }
    const status = await this.verifyLicenseKey();
    const state = this.licenseState();
    if (state === "invalid" || state === "locked") {
      new ProUpsellModal(this.app, this, status === "invalid" ? "invalid" : "unknown").open();
      return null;
    }
    const source = this.getActiveNoteSource();
    if (!source) {
      new import_obsidian.Notice("Open a Markdown note with a product table first.");
      return null;
    }
    let startText;
    try {
      startText = await this.readSourceText(source);
    } catch (error) {
      new import_obsidian.Notice(`Could not read the note: ${error?.message ?? String(error)}`, 8e3);
      return null;
    }
    const before = this.data.notes?.[source.file.path] ?? null;
    new import_obsidian.Notice("Checking the product table...");
    let result;
    try {
      result = await checkNote(startText, { before, fetch: this.fetchImpl, now: Date.now(), timeoutMs: FETCH_TIMEOUT_MS });
    } catch (error) {
      new import_obsidian.Notice(`Recall check failed: ${error?.message ?? String(error)}`, 8e3);
      return null;
    }
    let currentText;
    try {
      currentText = await this.readSourceText(source);
    } catch (error) {
      new import_obsidian.Notice(`Could not re-read the note: ${error?.message ?? String(error)}`, 8e3);
      return null;
    }
    if (currentText !== startText) {
      new import_obsidian.Notice("The note changed while the check was running, so nothing was written. Run the command again.", 8e3);
      return null;
    }
    await this.writeSourceText(source, result.text);
    this.data.notes[source.file.path] = result.state;
    await this.save();
    this.lastResults = result.results;
    this.lastChanges = result.changes ?? null;
    this.refreshView();
    const fresh = result.changes?.length ?? 0;
    new import_obsidian.Notice(fresh ? `Recall check written to the note. ${fresh} product(s) have new recalls.` : "Recall check written to the note.");
    return result;
  }
  // A note that is open in an editor may have unsaved text; the automatic re-check skips it
  // and leaves it to the command, which compares the editor text right before writing.
  isFileOpenInEditor(path) {
    const leaves = this.app.workspace.getLeavesOfType?.("markdown") ?? [];
    return leaves.some((leaf) => leaf?.view?.file?.path === path);
  }
  // Pro, automatic: only while Obsidian is open, and only after the user turned the toggle on.
  async runAutoRecheck() {
    if (!this.data.settings.autoRecheck || this.autoRunning) return;
    this.autoRunning = true;
    try {
      this.data.lastAutoAt = Date.now();
      await this.save();
      if (Date.now() - (this.data.license.lastCheckedAt ?? 0) > LICENSE_RECHECK_MS) {
        await this.verifyLicenseKey();
      }
      const state = this.licenseState();
      if (state === "invalid" || state === "locked") return;
      for (const path of Object.keys(this.data.notes ?? {})) {
        const file = this.app.vault.getAbstractFileByPath?.(path) ?? null;
        if (!file) continue;
        const before = this.data.notes[path];
        let startText;
        let result;
        let currentText;
        try {
          startText = await this.app.vault.read(file);
          result = await checkNote(startText, { before, fetch: this.fetchImpl, now: Date.now(), timeoutMs: FETCH_TIMEOUT_MS });
          currentText = await this.app.vault.read(file);
        } catch {
          continue;
        }
        if (currentText !== startText || this.data.notes[path] !== before) continue;
        if (result.results.some((r) => r.sourcesNotChecked?.length)) continue;
        const open = this.isFileOpenInEditor(path);
        if (!open && result.text !== startText) await this.app.vault.modify(file, result.text);
        const told = new Set(before["#told"] ?? []);
        const idOfNew = (c, r) => JSON.stringify([c.product, r.source, r.recallNumber ?? [r.date, r.title]]);
        const fresh = result.changes.filter((c) => c.recalls.some((r) => !told.has(idOfNew(c, r))));
        for (const c of fresh) for (const r of c.recalls) told.add(idOfNew(c, r));
        this.data.notes[path] = { ...result.state, ...before, ...told.size ? { "#told": [...told] } : {} };
        await this.save();
        if (fresh.length) {
          this.lastResults = result.results;
          this.lastChanges = result.changes;
          this.refreshView();
          new import_obsidian.Notice(`Product Recall Check: ${fresh.length} product(s) with new recalls in ${path}.${open ? " The note is open, so it was not changed. Run the table check to write the answer." : ""}`, 0);
        }
      }
    } finally {
      this.autoRunning = false;
    }
  }
  // The last answer of a note is kept under its path. Follow the note when it or its folder is renamed.
  async moveNoteState(from, to) {
    const notes = this.data.notes ?? {};
    let moved = false;
    for (const path of Object.keys(notes)) {
      if (path !== from && !path.startsWith(`${from}/`)) continue;
      notes[to + path.slice(from.length)] = notes[path];
      delete notes[path];
      moved = true;
    }
    if (moved) await this.save();
  }
  insertCallout(result) {
    const view = this.findInsertionView();
    if (!view || !view.editor) {
      new import_obsidian.Notice("Open a note and place the cursor where the callout should go, then press Insert callout again.");
      return false;
    }
    const callout = buildCallout(result);
    const around = textAroundCursor(view.editor);
    const text = around ? wrapCallout(callout, around.before, around.after) : `

${callout}

`;
    view.editor.replaceSelection(text);
    new import_obsidian.Notice("Recall callout inserted.");
    return true;
  }
  refreshView() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
      const view = leaf.view;
      if (view && typeof view.render === "function") view.render();
    }
  }
  async activateView() {
    const { workspace } = this.app;
    const existing = workspace.getLeavesOfType(VIEW_TYPE);
    let leaf = existing[0] ?? null;
    if (!leaf) {
      leaf = workspace.getRightLeaf(false) ?? workspace.getLeaf(true);
      if (!leaf) return;
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
    }
    workspace.revealLeaf(leaf);
    this.refreshView();
  }
};
