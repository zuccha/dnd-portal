import { chakra, Popover, Portal, Span, VStack } from "@chakra-ui/react";
import { useRef, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { AttackAction } from "~/models/character-sheets/attacks";
import { formatDamage } from "../../components/format-damage";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Versatile Damage Props
//------------------------------------------------------------------------------

type VersatileDamageProps = {
  action: Extract<AttackAction, { kind: "weapon" }>;
  damageType: string;
  editor: StatisticControls;
};

//------------------------------------------------------------------------------
// Versatile Damage
//------------------------------------------------------------------------------

export default function VersatileDamage({ action, damageType, editor }: VersatileDamageProps) {
  const { t } = useI18nLangContext(labels);
  const [open, setOpen] = useState(false);
  const selected = useRef<typeof action.damage | null>(null);
  const { damage, damage_versatile: versatile, weapon } = action;
  if (!versatile) return null;
  const custom = damage.contributions.some((c) => c.origin.kind === "custom");
  const summary =
    damage.value === versatile.value &&
    damage.dice === `+ ${weapon.damage}` &&
    versatile.dice === `+ ${weapon.damage_versatile}`
      ? formatDamage(damage.value, `${weapon.damage} (${weapon.damage_versatile})`)
      : `${formatDamage(damage.value, damage.dice)} (${formatDamage(versatile.value, versatile.dice)})`;
  return (
    <Popover.Root
      lazyMount
      unmountOnExit
      open={open}
      onOpenChange={(details) => setOpen(details.open)}
      onExitComplete={() => {
        if (!selected.current) return;
        editor.open(`attacks.${action.profile}.damage`, selected.current.virtual);
        selected.current = null;
      }}
    >
      <Popover.Trigger asChild>
        <chakra.button
          type="button"
          cursor="pointer"
          textAlign="start"
          color={custom ? { base: editor.palette[800], _dark: editor.palette[100] } : undefined}
        >
          {summary} {damageType}
        </chakra.button>
      </Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Content w="fit-content">
            <Popover.Arrow />
            <Popover.Body p={1}>
              <VStack align="stretch" gap={1}>
                {(
                  [
                    ["one", damage],
                    ["two", versatile],
                  ] as const
                ).map(([key, stat]) => (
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
                    <Span fontWeight="semibold">{formatDamage(stat.value, stat.dice)}</Span>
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
  one: { en: "One-handed", it: "A una mano" },
  two: { en: "Two-handed", it: "A due mani" },
};
