import { readFile, writeFile } from "node:fs/promises";

//------------------------------------------------------------------------------
// Normalize Localized Text Capitalization
//------------------------------------------------------------------------------

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes("--write");
  const bundlePaths = args.filter((arg) => arg !== "--write");
  if (bundlePaths.length === 0) {
    throw new Error(
      "Usage: node tools/normalize_localized_text_capitalization.mjs [--write] <bundle.json...>",
    );
  }

  const richTextFields = new Set([
    "actions",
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
  const glossary = [...glossaryGroups].map(([english, variants]) => ({ english, variants }));
  const commonNounGlossaryTerms = new Set([
    "Action",
    "Actions",
    "Attack action",
    "Bonus Action",
    "Bonus Actions",
    "Burrow Speed",
    "Climb Speed",
    "Fly Speed",
    "Immunities",
    "Condition Immunity",
    "Condition Immunities",
    "Vulnerabilities",
    "Legendary Action",
    "Legendary Action Uses",
    "Legendary Actions",
    "Line",
    "Material component",
    "Material components",
    "Range",
    "Reach",
    "Reaction",
    "Reactions",
    "Somatic component",
    "Somatic components",
    "Speed",
    "Swim Speed",
    "Temporary Hit Point",
    "Temporary Hit Points",
    "Verbal component",
    "Verbal components",
  ]);

  for (const bundlePath of bundlePaths) {
    const original = await readFile(bundlePath, "utf8");
    const bundle = JSON.parse(original);
    const stats = {
      glossaryChanges: 0,
      headingChanges: 0,
      newlineMismatches: 0,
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
      );
      return prefix.slice(boundary + 1).replace(/[\s*_#>•—–"“”'‘’-]/g, "").length === 0;
    }

    function italianTitleCase(value, sentenceStart = false, englishText = "", englishTerm = "") {
      let firstWord = true;
      let result = value.replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => {
        const lower = word.toLocaleLowerCase("it");
        if (word.length > 1 && word === word.toLocaleUpperCase("it")) {
          firstWord = false;
          return word;
        }
        const capitalize =
          (!minorWords.has(lower) && !alwaysLowercase.has(lower)) ||
          (sentenceStart && firstWord && !alwaysLowercase.has(lower));
        firstWord = false;
        return capitalize ? `${lower[0].toLocaleUpperCase("it")}${lower.slice(1)}` : lower;
      });

      const hasEnglishTerm = (term) =>
        englishTerm === term ||
        new RegExp(`(?<![\\p{L}])${escapeRegExp(term)}(?![\\p{L}])`, "u").test(englishText);
      const applyItalianTerm = (variants, transform) => {
        for (const variant of variants) {
          const regex = new RegExp(`(?<![\\p{L}])${escapeRegExp(variant)}(?![\\p{L}])`, "iu");
          const match = regex.exec(result);
          if (!match) continue;
          result =
            result.slice(0, match.index) +
            transform(match[0], match.index === 0 && sentenceStart) +
            result.slice(match.index + match[0].length);
        }
      };

      const isBonusAction =
        englishTerm === "Bonus Action" ||
        englishTerm === "Bonus Actions" ||
        (!englishTerm && (hasEnglishTerm("Bonus Action") || hasEnglishTerm("Bonus Actions")));
      const isLegendaryAction =
        englishTerm === "Legendary Action" ||
        englishTerm === "Legendary Actions" ||
        englishTerm === "Legendary Action Uses" ||
        (!englishTerm &&
          (hasEnglishTerm("Legendary Action") || hasEnglishTerm("Legendary Actions")));
      const isGenericAction =
        englishTerm === "Action" ||
        englishTerm === "Actions" ||
        (!englishTerm && (hasEnglishTerm("Action") || hasEnglishTerm("Actions")));
      if (!isBonusAction && !isLegendaryAction && isGenericAction) {
        applyItalianTerm(["azione", "azioni"], (term, atSentenceStart) =>
          atSentenceStart ? capitalizeInitial(term) : term.toLocaleLowerCase("it"),
        );
      }
      if (hasEnglishTerm("Attack action")) {
        applyItalianTerm(
          ["azione di attacco"],
          (term, atSentenceStart) =>
            `${atSentenceStart ? "A" : "a"}${term.slice(1).toLocaleLowerCase("it").replace(" di attacco", " di Attacco")}`,
        );
      }
      if (hasEnglishTerm("Range")) {
        const weaponProperty = /\bRange\s*(?::|\d|\{\{)/u.test(englishText);
        applyItalianTerm(["gittata"], (term, atSentenceStart) =>
          weaponProperty || atSentenceStart
            ? capitalizeInitial(term)
            : term.toLocaleLowerCase("it"),
        );
      }
      if (hasEnglishTerm("Line")) {
        applyItalianTerm(["linea"], (term) => term.toLocaleLowerCase("it"));
      }
      if (hasEnglishTerm("Reach")) {
        const weaponProperty = /\bReach\s+(?:properties|weapons)\b/u.test(englishText);
        applyItalianTerm(["portata"], (term) =>
          weaponProperty ? capitalizeInitial(term) : term.toLocaleLowerCase("it"),
        );
      }
      for (const [english, variants] of [
        ["Material component", ["componente Materiale"]],
        ["Material components", ["componenti Materiali"]],
        ["Somatic component", ["componente Somatica"]],
        ["Somatic components", ["componenti Somatiche"]],
        ["Verbal component", ["componente Verbale"]],
        ["Verbal components", ["componenti Verbali"]],
      ]) {
        if (!hasEnglishTerm(english)) continue;
        applyItalianTerm(variants, (term, atSentenceStart) => {
          const [component, type] = term.split(" ");
          return `${atSentenceStart ? capitalizeInitial(component) : component.toLocaleLowerCase("it")} ${capitalizeInitial(type)}`;
        });
      }
      return result;
    }

    function collectMatches(text, entries, patterns, discardAmbiguousTies = false) {
      const matches = [];
      for (const entry of entries) {
        for (const pattern of patterns(entry)) {
          const regex = new RegExp(`(?<![\\p{L}])${escapeRegExp(pattern)}(?![\\p{L}])`, "giu");
          for (const match of text.matchAll(regex)) {
            matches.push({
              end: match.index + match[0].length,
              entry,
              length: match[0].length,
              start: match.index,
              text: match[0],
              variant: pattern,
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
        if (discardAmbiguousTies && new Set(sameSpan.map(({ entry }) => entry.english)).size > 1)
          continue;
        const best = sameSpan[0];
        if (!selected.some((existing) => best.start < existing.end && existing.start < best.end)) {
          selected.push(best);
        }
      }
      return selected;
    }

    function normalizeGlossary(value) {
      const englishLines = value.en.split("\n");
      const italianLines = value.it.split("\n");
      for (let i = 0; i < englishLines.length; i++) {
        const sourceLine = englishLines[i];
        const targetLine = italianLines[i];
        const source = collectMatches(sourceLine, glossary, ({ english }) => [english]);
        const target = collectMatches(targetLine, glossary, ({ variants }) => variants, true);
        const sourceMatchesByTerm = new Map();
        const targetMatchesByTerm = new Map();
        for (const match of source) {
          const matches = sourceMatchesByTerm.get(match.entry.english) ?? [];
          matches.push(match);
          sourceMatchesByTerm.set(match.entry.english, matches);
        }
        for (const match of target) {
          const matches = targetMatchesByTerm.get(match.entry.english) ?? [];
          matches.push(match);
          targetMatchesByTerm.set(match.entry.english, matches);
        }
        const targetMatchesToNormalize = new Map();
        for (const [english, sourceMatches] of sourceMatchesByTerm) {
          const targetMatches = targetMatchesByTerm.get(english) ?? [];
          if (sourceMatches.length !== targetMatches.length) {
            stats.unmatchedTermCounts++;
            continue;
          }
          for (let matchIndex = 0; matchIndex < sourceMatches.length; matchIndex++) {
            const sourceMatch = sourceMatches[matchIndex];
            const targetMatch = targetMatches[matchIndex];
            const commonNounTerm = commonNounGlossaryTerms.has(english);
            if (
              targetMatch &&
              (commonNounTerm ||
                (sourceMatch?.text === english && !isSentenceStart(sourceLine, sourceMatch.start)))
            ) {
              targetMatchesToNormalize.set(targetMatch, sourceMatch);
            }
          }
        }
        const replacements = target
          .filter((match) => targetMatchesToNormalize.has(match))
          .map((match) => ({
            ...match,
            replacement: italianTitleCase(
              match.variant,
              isSentenceStart(targetLine, match.start),
              sourceLine.slice(
                Math.max(0, targetMatchesToNormalize.get(match).start - 60),
                targetMatchesToNormalize.get(match).start + match.entry.english.length + 60,
              ),
              match.entry.english,
            ),
          }))
          .filter(({ text, replacement }) => text !== replacement);
        for (const match of replacements.toReversed()) {
          italianLines[i] =
            italianLines[i].slice(0, match.start) +
            match.replacement +
            italianLines[i].slice(match.end);
          stats.glossaryChanges++;
        }
      }
      value.it = italianLines.join("\n");
    }

    function normalizeGlossaryAcrossValue(value, commonTermsOnly = false) {
      const source = collectMatches(value.en, glossary, ({ english }) => [english]);
      const target = collectMatches(value.it, glossary, ({ variants }) => variants, true);
      const sourceMatchesByTerm = new Map();
      const targetMatchesByTerm = new Map();
      for (const match of source) {
        if (commonTermsOnly && !commonNounGlossaryTerms.has(match.entry.english)) continue;
        const matches = sourceMatchesByTerm.get(match.entry.english) ?? [];
        matches.push(match);
        sourceMatchesByTerm.set(match.entry.english, matches);
      }
      for (const match of target) {
        if (commonTermsOnly && !commonNounGlossaryTerms.has(match.entry.english)) continue;
        const matches = targetMatchesByTerm.get(match.entry.english) ?? [];
        matches.push(match);
        targetMatchesByTerm.set(match.entry.english, matches);
      }

      const targetMatchesToNormalize = new Map();
      for (const [english, sourceMatches] of sourceMatchesByTerm) {
        const targetMatches = targetMatchesByTerm.get(english) ?? [];
        if (sourceMatches.length !== targetMatches.length) {
          stats.unmatchedTermCounts++;
          continue;
        }
        for (let matchIndex = 0; matchIndex < sourceMatches.length; matchIndex++) {
          const sourceMatch = sourceMatches[matchIndex];
          const targetMatch = targetMatches[matchIndex];
          const commonNounTerm = commonNounGlossaryTerms.has(english);
          if (
            targetMatch &&
            (commonNounTerm ||
              (sourceMatch?.text === english && !isSentenceStart(value.en, sourceMatch.start)))
          ) {
            targetMatchesToNormalize.set(targetMatch, sourceMatch);
          }
        }
      }

      const replacements = target
        .filter((match) => targetMatchesToNormalize.has(match))
        .map((match) => {
          const sourceMatch = targetMatchesToNormalize.get(match);
          return {
            ...match,
            replacement: italianTitleCase(
              match.variant,
              isSentenceStart(value.it, match.start),
              value.en.slice(
                Math.max(0, sourceMatch.start - 60),
                sourceMatch.start + match.entry.english.length + 60,
              ),
              match.entry.english,
            ),
          };
        })
        .filter(({ text, replacement }) => text !== replacement);
      for (const match of replacements.toReversed()) {
        value.it = value.it.slice(0, match.start) + match.replacement + value.it.slice(match.end);
        stats.glossaryChanges++;
      }
    }

    function capitalizeInitial(value) {
      return `${value[0].toLocaleUpperCase("it")}${value.slice(1).toLocaleLowerCase("it")}`;
    }

    function extractHeading(line) {
      const formatted = line.match(/^(\s*)(\*\*|__|##)(.+?)\2(.*)$/);
      if (formatted) {
        const after = formatted[4].trim();
        const headingText = formatted[3].trim();
        const headingOnly = !after && !/:\s*\d/.test(headingText) && !/[.!?].+/.test(headingText);
        const headingThenBody = Boolean(after) && /[.!?]$/.test(headingText);
        if (formatted[2] === "##" || headingOnly || headingThenBody) {
          return {
            end: formatted[1].length + formatted[2].length + formatted[3].length,
            marker: formatted[2],
            start: formatted[1].length + formatted[2].length,
            text: formatted[3],
          };
        }
      }
      const action = line.match(/^(\s*:::action\s+)(.+?)\s*$/);
      return action
        ? { end: line.length, marker: ":::action", start: action[1].length, text: action[2] }
        : undefined;
    }

    function isTitleCasedEnglish(value) {
      return (value.match(/\b[A-Za-z][A-Za-z’'-]*\b/g) ?? [])
        .slice(1)
        .some((word) => /^[A-Z]/.test(word));
    }

    function trimHeadingPunctuation(value) {
      return value
        .trim()
        .replace(/[.!?:]+$/u, "")
        .trim();
    }

    function normalizeHeadings(value) {
      const englishLines = value.en.split("\n");
      const italianLines = value.it.split("\n");
      const headingPairs = [];
      for (let i = 0; i < englishLines.length; i++) {
        const source = extractHeading(englishLines[i]);
        const target = extractHeading(italianLines[i]);
        if (
          !source ||
          !target ||
          source.marker !== target.marker ||
          !isTitleCasedEnglish(source.text)
        ) {
          continue;
        }
        const replacement = italianTitleCase(target.text, true, source.text);
        if (replacement !== target.text) {
          italianLines[i] =
            italianLines[i].slice(0, target.start) +
            replacement +
            italianLines[i].slice(target.end);
          stats.headingChanges++;
        }
        headingPairs.push({
          english: trimHeadingPunctuation(source.text),
          italian: trimHeadingPunctuation(replacement),
          lineIndex: i,
        });
      }
      value.it = italianLines.join("\n");

      for (const heading of headingPairs) {
        if (heading.english.split(/\s+/u).length < 2) continue;
        const englishStart =
          englishLines.slice(0, heading.lineIndex + 1).join("\n").length +
          (heading.lineIndex < englishLines.length - 1 ? 1 : 0);
        const italianStart =
          italianLines.slice(0, heading.lineIndex + 1).join("\n").length +
          (heading.lineIndex < italianLines.length - 1 ? 1 : 0);
        const englishBody = value.en.slice(englishStart);
        const italianBody = value.it.slice(italianStart);
        const sourceRegex = new RegExp(
          `(?<![\\p{L}])${escapeRegExp(heading.english)}(?![\\p{L}])`,
          "gu",
        );
        const targetRegex = new RegExp(
          `(?<![\\p{L}])${escapeRegExp(heading.italian)}(?![\\p{L}])`,
          "giu",
        );
        const sourceMatches = [...englishBody.matchAll(sourceRegex)].filter(
          ({ index }) => !isSentenceStart(englishBody, index),
        );
        if (sourceMatches.length === 0) continue;
        const targetMatches = [...italianBody.matchAll(targetRegex)];
        if (targetMatches.length !== sourceMatches.length) continue;
        const first = targetMatches[0];
        if (
          !first ||
          first[0][0] !== first[0][0].toLocaleUpperCase("it") ||
          isSentenceStart(italianBody, first.index)
        ) {
          continue;
        }

        let updatedBody = italianBody;
        for (const match of targetMatches.toReversed()) {
          const replacement = italianTitleCase(match[0], false, heading.english);
          updatedBody =
            updatedBody.slice(0, match.index) +
            replacement +
            updatedBody.slice(match.index + match[0].length);
        }
        value.it = `${value.it.slice(0, italianStart)}${updatedBody}`;
      }
    }

    function normalizeLocalizedText(value) {
      if ((value.en.match(/\n/g) ?? []).length !== (value.it.match(/\n/g) ?? []).length) {
        stats.newlineMismatches++;
        normalizeGlossaryAcrossValue(value);
        return;
      }
      normalizeGlossary(value);
      normalizeGlossaryAcrossValue(value, true);
      normalizeHeadings(value);
    }

    function visit(value) {
      if (!value || typeof value !== "object") return;
      if (Array.isArray(value)) return value.forEach(visit);
      for (const [key, child] of Object.entries(value)) {
        if (
          richTextFields.has(key) &&
          child &&
          typeof child.en === "string" &&
          typeof child.it === "string"
        ) {
          stats.richTextValues++;
          normalizeLocalizedText(child);
        }
        visit(child);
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
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
