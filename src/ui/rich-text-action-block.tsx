import { Box, Span } from "@chakra-ui/react";
import { useCallback } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import RichText, { type RichTextPattern } from "./rich-text";
import type { RichTextBlockPattern } from "./rich-text-block-pattern";

const spellComponentExemptions = ["v", "s", "m", "vs", "vm", "sm", "vsm"] as const;

//------------------------------------------------------------------------------
// Rich Text Action Segment
//------------------------------------------------------------------------------

type RichTextActionSegment =
  | { kind: "attack"; mode: "melee" | "range" | "mixed"; modifier: string; values: string[] }
  | {
      kind: "label";
      label:
        | "any_outcome"
        | "failure"
        | "failure_1"
        | "failure_2"
        | "failure_next"
        | "hit"
        | "hit_or_miss"
        | "response"
        | "success"
        | "trigger";
      value: string;
    }
  | { ability: string; condition?: string; dc: string; kind: "save" }
  | { count?: string; each?: boolean; kind: "spell_frequency"; value: string }
  | {
      ability: string;
      attackBonus: string;
      components?: (typeof spellComponentExemptions)[number];
      dc: string;
      kind: "spells";
      subject: string;
    }
  | { kind: "paragraph" | "text"; value: string };

//------------------------------------------------------------------------------
// Rich Text Action Block
//------------------------------------------------------------------------------

type RichTextActionBlockProps = {
  name: string;
  patterns: RichTextPattern[];
  segments: RichTextActionSegment[];
};

// eslint-disable-next-line react-refresh/only-export-components
function RichTextActionBlock({ name, patterns, segments }: RichTextActionBlockProps) {
  const { ti } = useI18nLangContext(actionLabels);
  const paragraphs = groupActionSegments(segments);

  return (
    <Box w="full">
      {paragraphs.map((paragraph, paragraphIndex) => (
        <Span display={paragraphIndex === 0 ? "inline" : "block"} key={paragraphIndex}>
          {paragraphIndex === 0 && (
            <>
              <b>{name}.</b>{" "}
            </>
          )}
          {paragraph.map((segment, segmentIndex) => (
            <Span key={segmentIndex}>
              {segmentIndex > 0 && " "}
              <RichText
                display="inline"
                patterns={patterns}
                text={renderSegment(segment, ti)}
                whiteSpace="pre-line"
              />
            </Span>
          ))}
        </Span>
      ))}
    </Box>
  );
}

//------------------------------------------------------------------------------
// Group Action Segments
//------------------------------------------------------------------------------

function groupActionSegments(segments: RichTextActionSegment[]) {
  const paragraphs: RichTextActionSegment[][] = [[]];

  for (const segment of segments) {
    if (segment.kind === "paragraph") {
      paragraphs.push([{ kind: "text", value: segment.value }]);
    } else if (segment.kind === "spell_frequency") {
      paragraphs.push([segment]);
    } else {
      paragraphs.at(-1)!.push(segment);
    }
  }

  return paragraphs;
}

//------------------------------------------------------------------------------
// Render Segment
//------------------------------------------------------------------------------

function renderSegment(
  segment: RichTextActionSegment,
  ti: (key: string, ...args: string[]) => string,
): string {
  if (segment.kind === "attack") {
    if (segment.mode === "mixed") return ti("mixed", segment.modifier, ...segment.values);
    return ti(segment.mode, segment.modifier, segment.values[0]!);
  }
  if (segment.kind === "save") {
    return segment.condition
      ? ti("save_with_condition", segment.ability, segment.dc, segment.condition)
      : ti("save", segment.ability, segment.dc);
  }
  if (segment.kind === "spells") {
    const { ability, attackBonus, components, dc, subject } = segment;
    const componentClause = components ? ti(`spells_${components}`) : "";
    const hasDc = dc !== "-";
    const hasAttackBonus = attackBonus !== "-";
    let stats = "";
    if (hasDc && hasAttackBonus) stats = ti("spells_stats_both", dc, attackBonus);
    else if (hasDc) stats = ti("spells_stats_dc", dc);
    else if (hasAttackBonus) stats = ti("spells_stats_attack", attackBonus);
    return ti("spells", subject, componentClause, ability, stats);
  }
  if (segment.kind === "spell_frequency") {
    if (!segment.count) return ti("spells_at_will", segment.value);
    return ti(
      segment.each ? "spells_per_day_each" : "spells_per_day",
      segment.count,
      segment.value,
    );
  }
  if (segment.kind === "label") {
    if (!segment.value && segment.label === "response") return ti("response_empty");
    return ti(segment.label, segment.value);
  }
  return segment.value;
}

//------------------------------------------------------------------------------
// Create Rich Text Action Block Pattern
//------------------------------------------------------------------------------

export function createRichTextActionBlockPattern(
  patterns: RichTextPattern[],
): RichTextBlockPattern {
  return {
    regex: /^:::action [^\r\n]+\r?\n[\s\S]*?\r?\n:::[ \t]*(?=\r?\n|$)/m,
    render: (source) => {
      const parsed = parseActionBlock(source);
      return parsed ? <RichTextActionBlock {...parsed} patterns={patterns} /> : undefined;
    },
  };
}

//------------------------------------------------------------------------------
// Parse Action Block
//------------------------------------------------------------------------------

function parseActionBlock(source: string): Omit<RichTextActionBlockProps, "patterns"> | undefined {
  const match = /^:::action ([^\r\n]+)\r?\n([\s\S]*?)\r?\n:::[ \t]*$/.exec(source);
  if (!match) return undefined;

  const segments: RichTextActionSegment[] = [];
  const lines: string[] = [];
  for (const line of match[2]!.split(/\r?\n/)) {
    if (/^\s*@/.test(line)) {
      lines.push(line.trim());
    } else if (lines.length > 0) {
      lines[lines.length - 1] += `\n${line}`;
    } else if (line.trim()) {
      return undefined;
    }
  }

  for (const line of lines) {
    const trimmedLine = line.trim();
    if (trimmedLine === "@response") {
      segments.push({ kind: "label", label: "response", value: "" });
      continue;
    }

    const lineMatch = /^(\S+)\s+([\s\S]+)$/.exec(trimmedLine);
    const label = lineMatch?.[1];
    const value = lineMatch?.[2]?.trim() ?? "";
    if (!label || !value) return undefined;

    if (label === "@melee" || label === "@range" || label === "@mixed") {
      const values = value.split("||").map((part) => part.trim());
      const expected = label === "@mixed" ? 3 : 2;
      if (values.length !== expected || values.some((part) => !part)) return undefined;
      segments.push({
        kind: "attack",
        mode: label.slice(1) as "melee" | "range" | "mixed",
        modifier: values[0]!,
        values: values.slice(1),
      });
      continue;
    }

    if (label === "@save") {
      const [ability, dc, ...condition] = value.split("||").map((part) => part.trim());
      if (!ability || !dc || condition.length > 1) return undefined;
      segments.push({ kind: "save", ability, condition: condition[0], dc });
      continue;
    }

    if (label === "@spells") {
      const [subject, ability, dc, attackBonus, exemption, ...extra] = value
        .split("||")
        .map((part) => part.trim());
      if (!subject || !ability || !dc || !attackBonus || extra.length) return undefined;
      const components = spellComponentExemptions.find((code) => code === exemption);
      if (exemption !== undefined && !components) return undefined;
      segments.push({ ability, attackBonus, components, dc, kind: "spells", subject });
      continue;
    }

    if (label === "@at_will") {
      segments.push({ kind: "spell_frequency", value });
      continue;
    }

    if (label === "@per_day" || label === "@per_day_each") {
      const frequency = /^([1-9]\d*)\s*\|\|\s*([\s\S]+)$/.exec(value);
      if (!frequency?.[1] || !frequency[2]) return undefined;
      segments.push({
        count: frequency[1],
        each: label === "@per_day_each",
        kind: "spell_frequency",
        value: frequency[2],
      });
      continue;
    }

    if (label === "@paragraph") {
      segments.push({ kind: "paragraph", value });
      continue;
    }

    if (
      [
        "@any_outcome",
        "@failure",
        "@failure_1",
        "@failure_2",
        "@failure_next",
        "@hit",
        "@hit_or_miss",
        "@response",
        "@success",
        "@trigger",
      ].includes(label)
    ) {
      segments.push({
        kind: "label",
        label: label.slice(1) as
          | "any_outcome"
          | "failure"
          | "failure_1"
          | "failure_2"
          | "failure_next"
          | "hit"
          | "hit_or_miss"
          | "response"
          | "success"
          | "trigger",
        value,
      });
      continue;
    }

    if (label === "@text") {
      segments.push({ kind: "text", value });
      continue;
    }

    return undefined;
  }

  return segments.length ? { name: match[1]!, segments } : undefined;
}

//------------------------------------------------------------------------------
// Action Labels
//------------------------------------------------------------------------------

const actionLabels: Record<string, Record<string, string>> = {
  any_outcome: {
    en: "__Failure or Success:__ <1>",
    it: "__Fallimento o Successo:__ <1>",
  },
  failure: {
    en: "__Failure:__ <1>",
    it: "__Fallimento:__ <1>",
  },
  failure_1: {
    en: "__First Failure:__ <1>",
    it: "__Primo Fallimento:__ <1>",
  },
  failure_2: {
    en: "__Second Failure:__ <1>",
    it: "__Secondo Fallimento:__ <1>",
  },
  failure_next: {
    en: "__Subsequent Failures:__ <1>",
    it: "__Fallimenti Successivi:__ <1>",
  },
  hit: {
    en: "__Hit:__ <1>.",
    it: "__Colpito:__ <1>.",
  },
  hit_or_miss: {
    en: "__Hit or Miss:__ <1>.",
    it: "__Colpito o mancato:__ <1>.",
  },
  melee: {
    en: "__Melee Attack Roll:__ <1>, reach <2>.",
    it: "__Tiro per colpire in mischia:__ <1>, portata <2>.",
  },
  mixed: {
    en: "__Melee or Ranged Attack Roll:__ <1>, reach <2> or range <3>.",
    it: "__Tiro per colpire in mischia o a distanza:__ <1>, portata <2> o gittata <3>.",
  },
  range: {
    en: "__Ranged Attack Roll:__ <1>, range <2>.",
    it: "__Tiro per colpire a distanza:__ <1>, gittata <2>.",
  },
  response: {
    en: "__Response:__ <1>",
    it: "__Esito:__ <1>",
  },
  response_empty: {
    en: "__Response:__",
    it: "__Esito:__",
  },
  save: {
    en: "__<1> Saving Throw:__ DC <2>.",
    it: "__Tiro salvezza su <1>:__ CD <2>.",
  },
  save_with_condition: {
    en: "__<1> Saving Throw:__ DC <2>, <3>",
    it: "__Tiro salvezza su <1>:__ CD <2>, <3>",
  },
  spells: {
    en: "<1> casts one of the following spells, <2>using <3> as the spellcasting ability<4>:",
    it: "<1> lancia uno dei seguenti incantesimi, <2>usando <3> come caratteristica da incantatore<4>:",
  },
  spells_at_will: {
    en: "• **At Will:** <1>",
    it: "• **A Volontà:** <1>",
  },
  spells_m: {
    en: "requiring no Material components and ",
    it: "senza richiedere componenti Materiali e ",
  },
  spells_per_day: {
    en: "• **<1>/Day:** <2>",
    it: "• **<1>/Giorno:** <2>",
  },
  spells_per_day_each: {
    en: "• **<1>/Day Each:** <2>",
    it: "• **<1>/Giorno Ciascuno:** <2>",
  },
  spells_s: {
    en: "requiring no Somatic components and ",
    it: "senza richiedere componenti Somatiche e ",
  },
  spells_sm: {
    en: "requiring no Somatic or Material components and ",
    it: "senza richiedere componenti Somatiche né Materiali e ",
  },
  spells_stats_attack: {
    en: " (<1> to hit)",
    it: " (<1> a colpire)",
  },
  spells_stats_both: {
    en: " (DC <1>, <2> to hit)",
    it: " (CD <1>, <2> a colpire)",
  },
  spells_stats_dc: {
    en: " (DC <1>)",
    it: " (CD <1>)",
  },
  spells_v: {
    en: "requiring no Verbal components and ",
    it: "senza richiedere componenti Verbali e ",
  },
  spells_vm: {
    en: "requiring no Verbal or Material components and ",
    it: "senza richiedere componenti Verbali né Materiali e ",
  },
  spells_vs: {
    en: "requiring no Verbal or Somatic components and ",
    it: "senza richiedere componenti Verbali né Somatiche e ",
  },
  spells_vsm: {
    en: "requiring no spell components and ",
    it: "senza richiedere alcuna componente e ",
  },
  success: {
    en: "__Success:__ <1>",
    it: "__Successo:__ <1>",
  },
  trigger: {
    en: "__Trigger:__ <1>",
    it: "__Attivazione:__ <1>",
  },
};

//------------------------------------------------------------------------------
// Use Rich Text Action Block Preprocessor
//------------------------------------------------------------------------------

export function useRichTextActionBlockPreprocessor() {
  const { ti } = useI18nLangContext(actionLabels);

  return useCallback(
    (text: string) =>
      text.replace(/^:::action [^\r\n]+\r?\n[\s\S]*?\r?\n:::[ \t]*(?=\r?\n|$)/gm, (source) => {
        const parsed = parseActionBlock(source);
        if (!parsed) return source;

        return groupActionSegments(parsed.segments)
          .map((paragraph, index) => {
            const prefix = index === 0 ? `**${parsed.name}.** ` : "";
            return `${prefix}${paragraph.map((segment) => renderSegment(segment, ti)).join(" ")}`;
          })
          .join("\n");
      }),
    [ti],
  );
}
