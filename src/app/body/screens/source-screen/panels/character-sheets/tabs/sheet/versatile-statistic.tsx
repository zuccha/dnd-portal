import { chakra, Popover, Portal, Span, VStack } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { AttackAction } from "~/models/character-sheets/attacks";
import Tooltip from "~/ui/tooltip";
import { formatSigned } from "~/utils/number";
import { formatDamage } from "../../components/format-damage";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Versatile Statistic Props
//------------------------------------------------------------------------------

type VersatileStatisticProps = {
  action: Extract<AttackAction, { kind: "weapon" }>;
  field: "attack_bonus" | "damage";
  suffix?: string;
  versatileSuffix?: string;
  editor: StatisticControls;
};

//------------------------------------------------------------------------------
// Versatile Statistic
//------------------------------------------------------------------------------

export default function VersatileStatistic({
  action,
  field,
  editor,
  suffix = "",
  versatileSuffix = "",
}: VersatileStatisticProps) {
  const { lang, t } = useI18nLangContext(labels);
  const [open, setOpen] = useState(false);
  const selected = useRef<typeof action.damage | null>(null);
  const first = action[field];
  const second = field === "damage" ? action.damage_versatile : action.attack_bonus_versatile;
  if (!second) return null;
  const custom = [first, second].some((stat) =>
    stat.contributions.some((c) => c.origin.kind === "custom" && c.status !== "filtered"),
  );
  function display(stat: typeof first, type: string) {
    if (field === "damage")
      return [formatDamage(stat.value, stat.dice), type].filter(Boolean).join(" ");
    return [
      stat.value === undefined ? "—" : formatSigned(stat.value),
      stat.dice,
      stat.advantage && t(stat.advantage),
    ]
      .filter(Boolean)
      .join(" ");
  }
  function notes(stat: typeof first) {
    return stat.contributions.flatMap((entry) => {
      const text = entry.circumstance?.[lang];
      return entry.operation === "note" && entry.status === "applied" && text ? [text] : [];
    });
  }
  const lines = new Map<string, string>();
  for (const text of notes(first)) lines.set(text, t("one"));
  for (const text of notes(second)) lines.set(text, lines.has(text) ? "" : t("two"));
  const tooltip = Array.from(lines, ([text, grip]) => (grip ? `${grip}: ${text}` : text)).join(
    "\n",
  );
  const one = display(first, suffix);
  const two = display(second, versatileSuffix);
  const compact =
    field === "damage" &&
    first.value === second.value &&
    suffix === versatileSuffix &&
    first.dice === `+ ${action.weapon.damage}` &&
    second.dice === `+ ${action.weapon.damage_versatile}`;
  const summary = compact
    ? `${formatDamage(first.value, `${action.weapon.damage} (${action.weapon.damage_versatile})`)} ${suffix}`
    : one === two
      ? one
      : `${one} (${two})`;
  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      open={open}
      onOpenChange={(details) => setOpen(details.open)}
      onExitComplete={() => {
        if (!selected.current) return;
        editor.open(
          `attacks.${action.profile}.${field}`,
          selected.current.virtual,
          selected.current.weaponContext,
        );
        selected.current = null;
      }}
    >
      <Tooltip content={tooltip} contentProps={{ whiteSpace: "pre-line" }} showArrow>
        <Popover.Trigger asChild>
          <chakra.button
            type="button"
            cursor="pointer"
            textAlign="start"
            textDecoration={tooltip ? "underline dotted" : "none"}
            textUnderlineOffset="0.16em"
            color={custom ? { base: editor.palette[800], _dark: editor.palette[100] } : undefined}
          >
            {summary}
          </chakra.button>
        </Popover.Trigger>
      </Tooltip>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="fit-content">
            <Popover.Arrow />
            <Popover.Body p={1}>
              <VStack align="stretch" gap={1}>
                {(
                  [
                    ["one", first, one],
                    ["two", second, two],
                  ] as const
                ).map(([key, stat, text]) => (
                  <chakra.button
                    key={key}
                    type="button"
                    display="flex"
                    justifyContent="space-between"
                    gap={4}
                    px={3}
                    py={2}
                    rounded="sm"
                    cursor="pointer"
                    _hover={{ bg: "bg.muted" }}
                    onClick={() => {
                      selected.current = stat;
                      setOpen(false);
                    }}
                  >
                    {t(key)}
                    <Span fontWeight="semibold">{text}</Span>
                  </chakra.button>
                ))}
              </VStack>
            </Popover.Body>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  advantage: { en: "Advantage", it: "Vantaggio" },
  disadvantage: { en: "Disadvantage", it: "Svantaggio" },
  one: { en: "One-handed", it: "A una mano" },
  two: { en: "Two-handed", it: "A due mani" },
};
