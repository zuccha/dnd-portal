import { useContributionTargets } from "~/app/body/resource-modules/benefits/use-contribution-targets";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useFormatCm } from "~/measures/distance";
import { useFormatGrams } from "~/measures/weight";
import { isSpeedExemption } from "~/models/character-sheets/contributions/speed";
import { equipmentLabels } from "~/models/character-sheets/equipment-variables";
import { FormulaError } from "~/models/character-sheets/formula";
import { readMeasurement } from "~/models/character-sheets/formulas/parser";
import { tokenize } from "~/models/character-sheets/formulas/tokenizer";
import { speedExemptions } from "~/models/character-sheets/statistics/definitions";
import {
  statistics,
  type CharacterStatistic,
} from "~/models/character-sheets/statistics/definitions";
import {
  creatureAbilities,
  useTranslateCreatureAbilityShort,
} from "~/models/types/creature-ability";
import { formatNumber } from "~/utils/number";
import type { EditableStatistic } from "./statistic-value";

//------------------------------------------------------------------------------
// Statistic Presentation
//------------------------------------------------------------------------------

export function useStatisticPresentation(target: EditableStatistic, formal: boolean) {
  const { lang, t } = useI18nLangContext(labels);
  const groups = useContributionTargets([], target === "defenses" ? "damage_defenses" : target);
  const abilityName = useTranslateCreatureAbilityShort(lang);
  const { variable, measure } = isStatistic(target)
    ? statistics[target]
    : {
        variable: isSpeedExemption(target) ? speedExemptions[target] : undefined,
        measure: undefined,
      };
  const formatDistance = useFormatCm();
  const formatWeight = useFormatGrams();
  let title = variable ?? target;
  const names = new Map<string, string>();

  for (const group of groups) {
    for (const item of group.items) {
      for (const field of item.fields) {
        const key = field.value;
        if (!isStatistic(key)) {
          if (isSpeedExemption(key)) names.set(speedExemptions[key], item.label);
          if (key === target)
            title =
              key === "carrying_capacity.size" ? `${group.label} · ${item.label}` : item.label;
          continue;
        }

        const name =
          key === "height_cm"
            ? t("height")
            : key === "weight_g"
              ? t("weight")
              : item.fields.length > 1
                ? `${group.label} · ${item.label} · ${field.label}`
                : group.items.length > 1
                  ? item.label
                  : group.label;
        if (key === target) title = name;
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

  function formatValue(value: number, kind = measure) {
    if (formal) return kind ? `${value} ${kind === "distance" ? "cm" : "g"}` : String(value);
    if (!kind) return formatNumber(value, lang);
    const format = kind === "distance" ? formatDistance : formatWeight;
    return `${value < 0 ? "−" : ""}${format(Math.abs(value))}`;
  }

  function formatFormula(source: string) {
    if (formal) return source;
    if (measure && /^[+-]?\d+(?:\.\d+)?$/.test(source.trim())) return formatValue(Number(source));
    try {
      let result = "";
      let offset = 0;
      const tokens = tokenize(source);
      const closing: string[] = [];
      for (let index = 0; index < tokens.length; index++) {
        const token = tokens[index]!;
        const { position, text } = token;
        result += source.slice(offset, position);
        const next = tokens[index + 1];
        const literal = next && readMeasurement(token, next);
        if (next && literal) {
          result += formatValue(literal.value, literal.measure);
          offset = next.position + next.text.length;
          index++;
          continue;
        }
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
  return { formatFormula, formatValue, title, variable };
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
  ...equipmentLabels,
  ",": { en: ",", it: ";" },
  "!=": { en: "≠", it: "≠" },
  "&&": { en: "and", it: "e" },
  "*": { en: "×", it: "×" },
  "-": { en: "−", it: "−" },
  "/": { en: "÷", it: "÷" },
  "<=": { en: "≤", it: "≤" },
  "==": { en: "=", it: "=" },
  ">=": { en: "≥", it: "≥" },
  "$self.attuned": { en: "Attuned", it: "In sintonia" },
  "$self.equipped": { en: "Equipped", it: "Equipaggiato" },
  "@ac": { en: "AC", it: "CA" },
  "@bright_light": { en: "Bright Light", it: "Luce Intensa" },
  "@carrying_multiplier": { en: "Size multiplier", it: "Moltiplicatore di taglia" },
  "@darkness": { en: "Darkness", it: "Oscurità" },
  "@dim_light": { en: "Dim Light", it: "Luce Fioca" },
  "@level": { en: "Level", it: "Livello" },
  "@max_hp": { en: "Max HP", it: "PF max" },
  "@pb": { en: "PB", it: "BC" },
  "false": { en: "false", it: "falso" },
  "height": { en: "Height", it: "Altezza" },
  "weight": { en: "Weight", it: "Peso" },
  "if": { en: "if", it: "se" },
  "maximum": { en: "Max", it: "Max" },
  "modifier": { en: "Mod", it: "Mod" },
  "proficiency": { en: "Prof", it: "Comp" },
  "save": { en: "Save", it: "TS" },
  "true": { en: "true", it: "vero" },
  "||": { en: "or", it: "o" },
};
