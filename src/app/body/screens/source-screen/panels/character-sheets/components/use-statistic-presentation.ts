import { useContributionTargets } from "~/app/body/resource-modules/benefits/use-contribution-targets";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { FormulaError } from "~/models/character-sheets/formula";
import { tokenize } from "~/models/character-sheets/formulas/tokenizer";
import {
  statistics,
  type CharacterStatistic,
} from "~/models/character-sheets/statistics/definitions";
import {
  creatureAbilities,
  useTranslateCreatureAbilityShort,
} from "~/models/types/creature-ability";

//------------------------------------------------------------------------------
// Statistic Presentation
//------------------------------------------------------------------------------

export function useStatisticPresentation(target: CharacterStatistic) {
  const { lang, t } = useI18nLangContext(labels);
  const groups = useContributionTargets([], target);
  const abilityName = useTranslateCreatureAbilityShort(lang);
  const variable = statistics[target].variable;
  let title = variable;
  const names = new Map<string, string>();

  for (const group of groups) {
    for (const item of group.items) {
      for (const field of item.fields) {
        const key = field.value;
        if (!isStatistic(key)) continue;
        const distance = key.startsWith("speed.") || key.startsWith("senses.");
        const name =
          item.fields.length > 1
            ? `${group.label} · ${item.label} · ${field.label}`
            : group.items.length > 1
              ? item.label
              : group.label;
        if (key === target) title = distance ? `${name} (cm)` : name;
        names.set(
          statistics[key].variable,
          key.startsWith("skills.") ? `${field.label} ${item.label}` : name,
        );
      }
    }
  }

  for (const ability of creatureAbilities) {
    const short = abilityName(ability);
    const prefix = `abilities.${ability}` as const;
    names.set(statistics[`${prefix}.score`].variable, short);
    names.set(statistics[`${prefix}.modifier`].variable, `${t("modifier")} ${short}`);
    names.set(statistics[`${prefix}.maximum`].variable, `${t("maximum")} ${short}`);
    names.set(statistics[`${prefix}.save`].variable, `${t("save")} ${short}`);
    names.set(
      statistics[`${prefix}.save_proficiency`].variable,
      `${t("proficiency")} ${t("save")} ${short}`,
    );
  }

  for (const key of Object.keys(labels)) names.set(key, t(key));

  function formatFormula(source: string) {
    try {
      let result = "";
      let offset = 0;
      const tokens = tokenize(source);
      const closing: string[] = [];
      for (const [index, { position, text }] of tokens.entries()) {
        result += source.slice(offset, position);
        const next = tokens[index + 1];
        if (next?.text === "(" && delimiters.has(text)) {
          offset = next.position;
          continue;
        }
        if (text === "(") {
          const [left, right] = delimiters.get(tokens[index - 1]?.text ?? "") ?? ["(", ")"];
          closing.push(right);
          result += left;
        } else if (text === ")") {
          result += closing.pop() ?? ")";
        } else {
          const number = lang === "it" && /^\d/.test(text) ? text.replace(".", ",") : text;
          result += names.get(text) ?? number;
        }
        offset = position + text.length;
      }
      return result;
    } catch (error) {
      // Keep incomplete input visible while the player edits it.
      if (error instanceof FormulaError) return source;
      throw error;
    }
  }
  return { formatFormula, title, variable };
}

//------------------------------------------------------------------------------
// Numeric Statistic Target
//------------------------------------------------------------------------------

function isStatistic(key: string): key is CharacterStatistic {
  return Object.hasOwn(statistics, key);
}

//------------------------------------------------------------------------------
// Mathematical Delimiters
//------------------------------------------------------------------------------

const delimiters = new Map<string, [string, string]>([
  ["abs", ["|", "|"]],
  ["ceil", ["⌈", "⌉"]],
  ["floor", ["⌊", "⌋"]],
]);

//------------------------------------------------------------------------------
// Formula Labels
//------------------------------------------------------------------------------

const labels = {
  ",": { en: ",", it: ";" },
  "!=": { en: "≠", it: "≠" },
  "&&": { en: "and", it: "e" },
  "*": { en: "×", it: "×" },
  "-": { en: "−", it: "−" },
  "/": { en: "÷", it: "÷" },
  "<=": { en: "≤", it: "≤" },
  "==": { en: "=", it: "=" },
  ">=": { en: "≥", it: "≥" },
  "@ac": { en: "AC", it: "CA" },
  "@bright_light": { en: "Bright Light", it: "Luce Intensa" },
  "@darkness": { en: "Darkness", it: "Oscurità" },
  "@dim_light": { en: "Dim Light", it: "Luce Fioca" },
  "@level": { en: "Level", it: "Livello" },
  "@max_hp": { en: "Max HP", it: "PF max" },
  "@pb": { en: "PB", it: "BC" },
  "false": { en: "false", it: "falso" },
  "if": { en: "if", it: "se" },
  "maximum": { en: "Max", it: "Max" },
  "modifier": { en: "Mod", it: "Mod" },
  "proficiency": { en: "Prof", it: "Comp" },
  "save": { en: "Save", it: "TS" },
  "true": { en: "true", it: "vero" },
  "||": { en: "or", it: "o" },
};
