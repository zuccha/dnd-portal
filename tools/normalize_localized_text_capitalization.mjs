import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";

//------------------------------------------------------------------------------
// Normalize Localized Text Capitalization
//------------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const reportArg = args.find((arg) => arg.startsWith("--report="));
  const bundlePaths = args.filter((arg) => arg !== "--write" && arg !== reportArg);
  if (bundlePaths.length === 0) {
    throw new Error(
      "Usage: node tools/normalize_localized_text_capitalization.mjs [--write] [--report=path] <bundle.json...>",
    );
  }

  const richTextFields = new Set([
    "actions",
    "attunement_notes",
    "attunement_notes_delta",
    "bonus_actions",
    "description",
    "description_delta",
    "lair_effects",
    "legendary_actions",
    "reactions",
    "traits",
    "upgrade",
    "utilize",
  ]);
  const minorWords = new Set(
    "a ad al allo alla alle agli ai da dal dallo dalla dalle dagli dai di del dello della delle degli dei d dell all in nel nello nella nelle negli nei nell su sul sullo sulla sulle sugli sui sull con col coi per tra fra e o ma che il lo la i gli le un uno una l senz".split(
      " ",
    ),
  );
  const alwaysLowercase = new Set(["componente", "componenti", "d", "dell", "senz"]);
  const titleMinorWords = new Set([...minorWords, "come", "senza"]);
  const glossaryGroups = new Map();
  const guide = await readFile("docs/localized-text-capitalization.md", "utf8");

  for (const line of guide.split("\n")) {
    if (!line.startsWith("|") || /^\|\s*-/.test(line)) continue;
    const [english, italian] = line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim());
    if (!english || !italian || english === "English") continue;
    const variants = italian.split(/,\s*/);
    glossaryGroups.set(english, [
      ...new Set([...(glossaryGroups.get(english) ?? []), ...variants]),
    ]);
  }
  const glossary = buildGlossary(glossaryGroups);
  const report = [];

  for (const bundlePath of bundlePaths) {
    const original = await readFile(bundlePath, "utf8");
    const bundle = JSON.parse(original);
    const stats = {
      glossaryChanges: 0,
      headingChanges: 0,
      nameChanges: 0,
      richTextValues: 0,
      unmatchedTermCounts: 0,
    };

    function escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function isSentenceStart(text, index) {
      const prefix = text.slice(0, index);
      const boundary = Math.max(
        prefix.lastIndexOf("."),
        prefix.lastIndexOf("!"),
        prefix.lastIndexOf("?"),
        prefix.lastIndexOf("\n"),
        prefix.lastIndexOf("\r"),
      );
      const remainder = prefix.slice(boundary + 1).replace(/^\s*(?::::action|@\w+)\s+/u, "");
      return remainder.replace(/[\s*_#>•—–"“”'‘’-]/g, "").length === 0;
    }

    function formatItalianTerm(value, initial, term, weaponProperty) {
      const lower = value.toLocaleLowerCase("it");
      if (term === "Attack action") {
        const result = lower.replace(" di attacco", " di Attacco");
        return initial ? upperFirstLetter(result) : result;
      }
      if (term === "Circle spell") {
        const result = lower.replace("del circolo", "del Circolo");
        return initial ? upperFirstLetter(result) : result;
      }
      if (
        term === "Action" ||
        term === "Actions" ||
        term === "Line" ||
        ((term === "Reach" || term === "Range") && !weaponProperty)
      ) {
        return initial ? upperFirstLetter(lower) : lower;
      }

      let firstWord = true;
      return value.replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => {
        const lowercase = word.toLocaleLowerCase("it");
        const capitalize =
          (firstWord && initial) || (!minorWords.has(lowercase) && !alwaysLowercase.has(lowercase));
        firstWord = false;
        if (word.length > 1 && word === word.toLocaleUpperCase("it")) return word;
        return capitalize ? upperFirstLetter(lowercase) : lowercase;
      });
    }

    function collectMatches(text, entries, patterns, flags, onAmbiguous) {
      const matches = [];
      for (const entry of entries) {
        for (const pattern of patterns(entry)) {
          const regex = new RegExp(`(?<![\\p{L}])${escapeRegExp(pattern)}(?![\\p{L}])`, flags);
          for (const match of text.matchAll(regex)) {
            const contextualTerm = onAmbiguous && getItalianContextTerm(entry.english, text, match);
            if (contextualTerm && contextualTerm !== entry.english) continue;
            matches.push({
              end: match.index + match[0].length,
              entry,
              length: match[0].length,
              start: match.index,
              text: match[0],
            });
          }
        }
      }
      matches.sort((a, b) => a.start - b.start || b.length - a.length);
      const selected = [];
      for (let i = 0; i < matches.length;) {
        const first = matches[i];
        const sameSpan = [];
        while (
          i < matches.length &&
          matches[i].start === first.start &&
          matches[i].length === first.length
        ) {
          sameSpan.push(matches[i]);
          i++;
        }
        const best = sameSpan[0];
        if (!selected.some((existing) => best.start < existing.end && existing.start < best.end)) {
          if (onAmbiguous && new Set(sameSpan.map(({ entry }) => entry.english)).size > 1) {
            onAmbiguous(sameSpan);
            continue;
          }
          selected.push(best);
        }
      }
      return selected;
    }

    function groupMatches(matches) {
      const byTerm = new Map();
      for (const match of matches) {
        const term = match.entry.english;
        if (!byTerm.has(term)) byTerm.set(term, []);
        byTerm.get(term).push(match);
      }
      return byTerm;
    }

    function maskLinkMetadata(text) {
      return text.replace(/\[\[([^\]\n]+)\]\]/gu, (link, content) => {
        const [, , fallback, override] = content.split(":");
        const label = override || fallback || "";
        if (!label) return "~".padEnd(link.length);
        const offset = link.lastIndexOf(`:${label}`) + 1;
        return `${" ".repeat(offset)}${label}`.padEnd(link.length);
      });
    }

    function usesWeaponProperty(term, text, match) {
      const after = text.slice(match.end);
      if (term === "Range") return /^\s*(?::|\d|\{\{|propert)/u.test(after);
      return /^\s+(?:propert\w*|weapons?)\b/u.test(after);
    }

    function normalizeGlossary(value, location) {
      const englishText = maskLinkMetadata(value.en);
      const italianText = maskLinkMetadata(value.it);
      const englishProse = maskEmphasis(maskActionTitles(maskResourceLinks(value.en)));
      const italianProse = maskEmphasis(maskActionTitles(maskResourceLinks(value.it)));
      const englishArmor = groupArmorCategories(
        englishProse,
        value.en,
        englishArmorPattern,
        englishCategoryPattern,
      );
      const italianArmor = groupArmorCategories(
        italianProse,
        value.it,
        italianArmorPattern,
        italianCategoryPattern,
      );
      const englishWeapons = groupWeaponCategories(englishProse, value.en, englishWeaponPattern);
      const italianWeapons = groupWeaponCategories(italianProse, value.it, italianWeaponPattern);
      const english = maskCategoryMatches(
        maskCategoryMatches(englishProse, englishArmor),
        englishWeapons,
      );
      const italian = maskCategoryMatches(
        maskCategoryMatches(italianProse, italianArmor),
        italianWeapons,
      );
      const byEnglishTerm = groupMatches(
        collectMatches(english, glossary, ({ forms }) => forms, "gu"),
      );
      const targetEntries = glossary.filter(({ english }) => byEnglishTerm.has(english));
      const ambiguousItalian = new Map();
      const byItalianTerm = groupMatches(
        collectMatches(
          italian,
          targetEntries,
          ({ variants }) => variants,
          "giu",
          (matches) => {
            for (const [term, occurrences] of groupMatches(matches)) {
              if (!ambiguousItalian.has(term)) ambiguousItalian.set(term, []);
              ambiguousItalian.get(term).push(occurrences[0]);
            }
          },
        ),
      );
      const replacements = [];

      const addReportEntry = (term, source, target, variants, reason, englishMatches = source) => {
        stats.unmatchedTermCounts++;
        report.push({
          bundle: bundlePath,
          englishCount: source.length,
          englishExcerpts: formatExcerpts(englishText, englishMatches),
          italianAmbiguousExcerpts: formatExcerpts(italianText, ambiguousItalian.get(term) ?? []),
          italianCount: target.length,
          italianExcerpts: formatExcerpts(italianText, target),
          italianText: target.length || ambiguousItalian.has(term) ? undefined : italianText,
          location,
          reason,
          term,
          variants,
        });
      };

      for (const [term, source] of byEnglishTerm) {
        const target = byItalianTerm.get(term) ?? [];
        const variants = source[0].entry.variants;
        const usages = new Set(
          term === "Reach" || term === "Range"
            ? source.map((match) => usesWeaponProperty(term, englishText, match))
            : [],
        );
        if (source.length !== target.length || usages.size > 1) {
          const reason = ambiguousItalian.has(term)
            ? "occorrenze italiane con significato ambiguo"
            : mismatchReason(target, usages);
          addReportEntry(term, source, target, variants, reason);
          continue;
        }
        const termReplacements = target
          .map((match) => {
            const initial = isSentenceStart(italianText, match.start);
            const text = value.it.slice(match.start, match.end);
            const replacement = formatItalianTerm(text, initial, term, usages.has(true));
            return { ...match, replacement, text };
          })
          .filter(({ replacement, text }) => replacement !== text);
        if (!termReplacements.length) continue;

        const entry = source[0].entry;
        const englishMatches = collectMatches(english, [entry], ({ forms }) => forms, "giu");
        if (englishMatches.some(({ text }) => !entry.forms.includes(text))) {
          addReportEntry(
            term,
            source,
            target,
            variants,
            "termine inglese con capitalizzazione mista",
            englishMatches,
          );
          continue;
        }
        replacements.push(...termReplacements);
      }
      for (const [categories, matches] of englishArmor) {
        const source = matches.filter(({ canonical }) => canonical);
        if (!source.length) continue;
        const target = italianArmor.get(categories) ?? [];
        const term = source[0].text;
        const variants = categories
          .split(",")
          .flatMap((category) =>
            ["armor", "Armor"].flatMap((noun) => glossaryGroups.get(`${category} ${noun}`) ?? []),
          );
        if (source.length !== target.length) {
          addReportEntry(term, source, target, variants, mismatchReason(target, new Set()));
          continue;
        }

        const nouns = new Set(matches.map(({ canonical, noun }) => (canonical ? noun : undefined)));
        if (nouns.size !== 1) {
          addReportEntry(
            term,
            source,
            target,
            variants,
            "gruppo inglese con capitalizzazione mista",
            matches,
          );
          continue;
        }
        for (const match of target) {
          const initial = isSentenceStart(italianText, match.start);
          const replacement = match.text.replace(italianArmorWordPattern, (word, index) => {
            const lower = word.toLowerCase();
            return index !== 0 || initial || nouns.has("Armor") ? upperFirstLetter(lower) : lower;
          });
          if (replacement !== match.text) replacements.push({ ...match, replacement });
        }
      }
      for (const [categories, matches] of englishWeapons) {
        const source = matches.filter(({ canonical }) => canonical);
        if (!source.length) continue;
        const target = italianWeapons.get(categories) ?? [];
        const nouns = new Set(
          matches.map(({ canonical, noun }) => (canonical ? /^W/.test(noun) : undefined)),
        );
        if (source.length !== target.length || nouns.size !== 1) {
          addReportEntry(
            source[0].text,
            source,
            target,
            ["arma/armi", categories.replaceAll(",", ", ")],
            nouns.size !== 1
              ? "gruppo inglese con capitalizzazione mista"
              : mismatchReason(target, new Set()),
            matches,
          );
          continue;
        }
        for (const match of target) {
          const initial = isSentenceStart(italianText, match.start);
          const replacement = match.text
            .replace(/^arm[ai]/i, (word) =>
              initial || nouns.has(true)
                ? upperFirstLetter(word.toLowerCase())
                : word.toLowerCase(),
            )
            .replace(/\b(?:semplic[ei]|guerra|mischia|distanza)\b/gi, (word) =>
              upperFirstLetter(word.toLowerCase()),
            )
            .replace(/\b(?:a|da|e|o)\b/gi, (word) => word.toLowerCase());
          if (replacement !== match.text) replacements.push({ ...match, replacement });
        }
      }
      replacements.sort((a, b) => b.start - a.start);
      for (const { end, replacement, start } of replacements) {
        value.it = `${value.it.slice(0, start)}${replacement}${value.it.slice(end)}`;
        stats.glossaryChanges++;
      }
    }

    function mismatchReason(target, usages) {
      if (usages.size > 1) return "contesti diversi";
      if (target.length > 0) return "conteggio diverso o ambiguo";
      return "nessuna controparte certa";
    }

    function extractHeading(line) {
      const formatted = line.match(/^(\s*)(\*\*|__|##)(.+?)\2(.*)$/);
      if (formatted) {
        const after = formatted[4].trim();
        const headingText = formatted[3].trim();
        const headingOnly = !after && !/:\s*\d/.test(headingText) && !/[.!?].+/.test(headingText);
        const headingThenBody = Boolean(after) && /[.!?]$/.test(headingText);
        if (formatted[2] === "##" || headingOnly || headingThenBody || headingText.endsWith(":")) {
          return {
            end: formatted[1].length + formatted[2].length + formatted[3].length,
            start: formatted[1].length + formatted[2].length,
            text: formatted[3],
          };
        }
      }
      const action = line.match(/^(\s*:::action\s+)(.+?)\s*$/);
      return action
        ? { end: action[1].length + action[2].length, start: action[1].length, text: action[2] }
        : undefined;
    }

    function upperFirstLetter(value) {
      return value.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase("it"));
    }

    function normalizeHeadingInitials(value) {
      // Headings are not paired by index: a translation can reorder them.
      value.it = value.it
        .split(/(\r\n|\r|\n)/u)
        .map((line) => {
          const heading = extractHeading(line);
          if (!heading) return line;
          const offset = maskLinkMetadata(heading.text).search(/\p{L}/u);
          if (offset < 0) return line;
          const replacement = `${heading.text.slice(0, offset)}${upperFirstLetter(heading.text.slice(offset))}`;
          if (replacement === heading.text) return line;
          stats.headingChanges++;
          return `${line.slice(0, heading.start)}${replacement}${line.slice(heading.end)}`;
        })
        .join("");
    }

    function normalizeNames(resource, fieldName) {
      const entries = resource[fieldName];
      if (!Array.isArray(entries)) return;
      for (const entry of entries) {
        const originalName = entry.name?.it;
        if (!originalName?.trim()) continue;
        let first = true;
        const name = originalName.replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => {
          const lower = word.toLocaleLowerCase("it");
          const minor = !first && titleMinorWords.has(lower);
          first = false;
          return minor ? lower : upperFirstLetter(word);
        });
        if (originalName === name) continue;
        entry.name.it = name;
        stats.nameChanges++;

        // Hidden titles may be repeated verbatim in the description's formatted lists.
        if (fieldName !== "benefits") continue;
        const heading = new RegExp(`\\*\\*${escapeRegExp(originalName)}(?=[.:]?\\*\\*)`, "gu");
        const descriptions = [
          resource.description,
          entry.description,
          ...(entry.description_variants ?? []).map((variant) => variant.description),
        ];
        for (const field of descriptions) {
          if (!field?.it) continue;
          field.it = field.it.replace(heading, () => {
            stats.headingChanges++;
            return `**${name}`;
          });
        }
      }
    }

    function visit(value, path = []) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) {
        value.forEach((entry, index) => visit(entry, [...path, index]));
        return;
      }
      normalizeNames(value, "benefits");
      normalizeNames(value, "counters");
      for (const [key, child] of Object.entries(value)) {
        if (
          richTextFields.has(key) &&
          child &&
          typeof child.en === "string" &&
          typeof child.it === "string" &&
          child.it.trim()
        ) {
          stats.richTextValues++;
          const name = value.name?.it || value.name?.en;
          normalizeGlossary(child, { field: key, name, resource: path.join(".") });
          normalizeHeadingInitials(child);
        }
        visit(child, [...path, key]);
      }
    }

    visit(bundle);
    console.log(`${bundlePath}: ${JSON.stringify(stats)}`);
    if (write) {
      await writeFile(
        bundlePath,
        `${JSON.stringify(bundle, null, 2)}${original.endsWith("\n") ? "\n" : ""}`,
      );
    }
  }
  const output = formatReport(report, bundlePaths);
  if (reportArg) {
    await writeFile(reportArg.slice("--report=".length), output);
  } else if (report.length) {
    console.warn(output.trimEnd());
  }
}

//------------------------------------------------------------------------------
// Build Glossary
//------------------------------------------------------------------------------

function buildGlossary(groups) {
  const glossary = new Map();
  const concepts = {
    "Hit Die": "Hit Dice",
    "Hit Point": "Hit Points",
    "Hit Point Dice": "Hit Dice",
    "Hit Point Die": "Hit Dice",
    "Temporary Hit Point": "Temporary Hit Points",
  };
  for (const [form, variants] of groups) {
    if (armorEntryPattern.test(form) || weaponEntryPattern.test(form)) continue;
    const english = concepts[form] ?? form;
    const entry = glossary.get(english) ?? { english, forms: [], variants: [] };
    entry.forms.push(form);
    entry.variants = [...new Set([...entry.variants, ...variants])];
    glossary.set(english, entry);
  }
  return [...glossary.values()];
}

//------------------------------------------------------------------------------
// Italian Context for Shared Terms
//------------------------------------------------------------------------------

function getItalianContextTerm(term, text, match) {
  if (term !== "Force" && term !== "Strength") return undefined;

  const before = text.slice(Math.max(0, match.index - 80), match.index);
  if (/^da[ \t]+forza$/iu.test(match[0]) || /\bdann[oi][ \t]+(?:da|di)[ \t]+$/iu.test(before)) {
    return "Force";
  }
  if (
    /\b(?:modificator[ei]|punteggi[oi]|prov[ae]|tir[oi][ \t]+salvezza)[ \t]+(?:di|su|della)[ \t]+$/iu.test(
      before,
    )
  ) {
    return "Strength";
  }
  return undefined;
}

//------------------------------------------------------------------------------
// Armor Category Patterns
//------------------------------------------------------------------------------

const armorEntryPattern = /^(?:Light|Medium|Heavy) [Aa]rmor$/;
const englishCategoryPattern = /light|medium|heavy/gi;
const italianCategoryPattern = /legger[ae]|medi[ae]|pesant[ei]/gi;
const italianArmorWordPattern = /^armatur[ae]|legger[ae]|medi[ae]|pesant[ei]/gi;
const englishArmorPattern =
  /(?<!\p{L})(?<categories>(?:light|medium|heavy)(?:(?:,[ \t]*(?:(?:and|or)[ \t]+)?|[ \t]+(?:and|or)[ \t]+)(?:light|medium|heavy))*)[ \t]+(?<noun>armor)(?!\p{L})/giu;
const italianArmorPattern =
  /(?<!\p{L})(?<noun>armatur[ae])[ \t]+(?<categories>(?:legger[ae]|medi[ae]|pesant[ei])(?:(?:,[ \t]*(?:[eo][ \t]+)?|[ \t]+[eo][ \t]+)(?:legger[ae]|medi[ae]|pesant[ei]))*)(?!\p{L})/giu;
const armorCategoryByPrefix = {
  hea: "Heavy",
  leg: "Light",
  lig: "Light",
  med: "Medium",
  pes: "Heavy",
};

//------------------------------------------------------------------------------
// Group Armor Categories
//------------------------------------------------------------------------------

function groupArmorCategories(text, original, pattern, categoryPattern) {
  const groups = new Map();
  for (const match of text.matchAll(pattern)) {
    const start = match.index;
    const end = start + match[0].length;
    if (original.slice(start, end) !== match[0]) continue;

    const { categories, noun } = match.groups;
    const names = categories.match(categoryPattern);
    const key = names
      .map((name) => armorCategoryByPrefix[name.slice(0, 3).toLowerCase()])
      .sort()
      .join(",");
    const canonical = names.every((name) => name[0] === name[0].toUpperCase());
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ canonical, end, noun, start, text: match[0] });
  }
  return groups;
}

//------------------------------------------------------------------------------
// Mask Category Matches
//------------------------------------------------------------------------------

function maskCategoryMatches(text, groups) {
  const matches = [...groups.values()].flat();
  for (const { end, start } of matches) {
    text = `${text.slice(0, start)}${" ".repeat(end - start)}${text.slice(end)}`;
  }
  return text;
}

//------------------------------------------------------------------------------
// Weapon Category Patterns
//------------------------------------------------------------------------------

const weaponEntryPattern = /^(?:Simple|Martial)(?: (?:Melee|Ranged))? [Ww]eapons?$/;
const englishWeaponPattern =
  /(?<!\p{L})(?<categories>(?:(?:melee|ranged)[ \t]+)?(?:simple|martial)(?:[ \t]+(?:and|or)[ \t]+(?:simple|martial))?(?:[ \t]+(?:melee|ranged))?)[ \t]+(?<noun>weapons?)(?!\p{L})/giu;
const italianWeaponPattern =
  /(?<!\p{L})(?<noun>arm[ai])[ \t]+(?<categories>(?:(?:da[ \t]+mischia|a[ \t]+distanza)[ \t]+)?(?:semplic[ei]|da[ \t]+guerra)(?:[ \t]+[eo][ \t]+(?:(?:da[ \t]+mischia|a[ \t]+distanza)[ \t]+)?(?:semplic[ei]|da[ \t]+guerra))?(?:[ \t]+(?:da[ \t]+mischia|a[ \t]+distanza))?)(?!\p{L})/giu;
const weaponCategoryByPrefix = {
  dis: "Distanza",
  gue: "Guerra",
  mar: "Guerra",
  mel: "Mischia",
  mis: "Mischia",
  ran: "Distanza",
  sem: "Semplice",
  sim: "Semplice",
};

//------------------------------------------------------------------------------
// Group Weapon Categories
//------------------------------------------------------------------------------

function groupWeaponCategories(text, original, pattern) {
  const groups = new Map();
  for (const match of text.matchAll(pattern)) {
    const { categories, noun } = match.groups;
    const start = match.index;
    const end = start + match[0].length;
    if (original.slice(start, end) !== match[0]) continue;

    const names = categories.match(
      /simple|martial|melee|ranged|semplic[ei]|guerra|mischia|distanza/gi,
    );
    const key = [
      ...new Set(names.map((name) => weaponCategoryByPrefix[name.slice(0, 3).toLowerCase()])),
    ]
      .sort()
      .join(",");
    const canonical = names.every((name) => name[0] === name[0].toUpperCase());
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ canonical, end, noun, start, text: match[0] });
  }
  return groups;
}

//------------------------------------------------------------------------------
// Mask Resource Links
//------------------------------------------------------------------------------

function maskResourceLinks(text) {
  return text.replace(/\[\[[\s\S]+?\]\]/g, (link) => link.replace(/[^\r\n]/g, " "));
}

//------------------------------------------------------------------------------
// Mask Action Titles
//------------------------------------------------------------------------------

function maskActionTitles(text) {
  return text.replace(
    /^([ \t]*:::action[ \t]+)([^\r\n]+)/gm,
    (_, prefix, title) => `${prefix}${" ".repeat(title.length)}`,
  );
}

//------------------------------------------------------------------------------
// Mask Emphasis
//------------------------------------------------------------------------------

function maskEmphasis(text) {
  return text.replace(/(\*\*|__)(.+?)\1/g, (match) => " ".repeat(match.length));
}

//------------------------------------------------------------------------------
// Format Excerpts
//------------------------------------------------------------------------------

function formatExcerpts(text, matches) {
  const contextLength = 60;
  const groups = [];
  for (const match of matches) {
    const start = Math.max(0, match.start - contextLength);
    const end = Math.min(text.length, match.end + contextLength);
    const previous = groups.at(-1);
    if (previous && start <= previous.end) {
      previous.end = end;
      previous.matches.push(match);
    } else {
      groups.push({ end, matches: [match], start });
    }
  }
  return groups.map(({ end, matches, start }) => {
    let cursor = start;
    const parts = matches.map((match) => {
      const part = `${text.slice(cursor, match.start)}>>>${text.slice(match.start, match.end)}<<<`;
      cursor = match.end;
      return part;
    });
    parts.push(text.slice(cursor, end));
    const excerpt = parts.join("").replace(/\s+/gu, " ").trim();
    return `${start ? "..." : ""}${excerpt}${end < text.length ? "..." : ""}`;
  });
}

//------------------------------------------------------------------------------
// Format Report
//------------------------------------------------------------------------------

function formatReport(report, bundlePaths) {
  const lines = [
    "Verifica della capitalizzazione",
    "Solo casi non risolti automaticamente. >>>...<<< evidenzia le occorrenze.",
    "EN conta le occorrenze con la grafia del glossario; IT conta le varianti riconosciute.",
  ];
  for (const path of bundlePaths) {
    const entries = report.filter(({ bundle }) => bundle === path);
    if (lines.at(-1) !== "") lines.push("");
    lines.push(`=== ${basename(path, ".json")} | ${entries.length} da verificare ===`, "");
    let previousResource;
    let previousField;
    let includedItalianText = false;
    for (const {
      englishCount,
      englishExcerpts,
      italianAmbiguousExcerpts,
      italianCount,
      italianExcerpts,
      italianText,
      location,
      reason,
      term,
      variants,
    } of entries) {
      const { field, name, resource } = location;
      if (resource !== previousResource) {
        lines.push(name ? `${name} [${resource}]` : resource);
        previousResource = resource;
        previousField = undefined;
      }
      if (field !== previousField) {
        lines.push(`  ${field}`);
        includedItalianText = false;
        previousField = field;
      }
      lines.push(
        `    ${term} | EN: ${englishCount}, IT: ${italianCount} | ${reason}`,
        `      Varianti cercate: ${variants.join(", ")}`,
        ...englishExcerpts.map((excerpt) => `      EN: ${excerpt}`),
        ...italianExcerpts.map((excerpt) => `      IT: ${excerpt}`),
        ...italianAmbiguousExcerpts.map((excerpt) => `      IT (ambiguo, non contato): ${excerpt}`),
      );
      if (italianText !== undefined && !includedItalianText) {
        lines.push(
          "      IT (testo del campo, nessuna corrispondenza):",
          ...italianText
            .split(/[\r\n]+/u)
            .map((line) => `        ${line.replace(/\s+/gu, " ").trim()}`),
        );
        includedItalianText = true;
      } else if (italianText !== undefined) {
        lines.push("      IT: nessuna corrispondenza; vedi il testo del campo sopra.");
      }
      lines.push("");
    }
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
