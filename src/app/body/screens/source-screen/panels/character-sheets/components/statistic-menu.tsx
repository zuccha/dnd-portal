import { HStack, IconButton, Menu, Portal, Span, useMediaQuery } from "@chakra-ui/react";
import { ChevronRightIcon, EllipsisIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedStatistic } from "~/models/character-sheets/contribution";
import type { EditableStatistic, StatisticControls } from "./statistic-value";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Statistic Menu Props
//------------------------------------------------------------------------------

type StatisticMenuProps = {
  children?: ReactNode;
  editor: StatisticControls;
  items: (StatisticMenuItem | { label: string; items: StatisticMenuItem[] })[];
  format?: (value: number) => string;
  title: string;
};

//------------------------------------------------------------------------------
// Statistic Menu Item
//------------------------------------------------------------------------------

type StatisticMenuItem = {
  label: string;
  statistic: {
    contributions: readonly Pick<ComputedStatistic["contributions"][number], "origin">[];
    value: number | string | undefined;
  };
  target: EditableStatistic;
};

//------------------------------------------------------------------------------
// Statistic Menu
//------------------------------------------------------------------------------

export default function StatisticMenu({
  children,
  editor: { open, palette },
  items,
  format = String,
  title,
}: StatisticMenuProps) {
  const { ti } = useI18nLangContext(labels);
  const [hover] = useMediaQuery(["(hover: hover)"], { fallback: [false] });
  function renderItem({ label, statistic, target }: StatisticMenuItem) {
    return (
      <Menu.Item key={target} value={target} cursor="pointer" onSelect={() => open(target)}>
        <Span flex={1}>{label}</Span>
        <Span
          fontWeight="semibold"
          color={
            statistic.contributions.some((c) => c.origin.kind === "custom")
              ? { base: palette[800], _dark: palette[100] }
              : undefined
          }
        >
          {statistic.value === undefined
            ? "—"
            : typeof statistic.value === "string"
              ? statistic.value
              : format(statistic.value)}
        </Span>
      </Menu.Item>
    );
  }

  return (
    <HStack
      position="absolute"
      insetEnd={1}
      gap={0}
      opacity={hover ? 0 : 1}
      _groupHover={{ opacity: 1 }}
      _groupFocusWithin={{ opacity: 1 }}
    >
      {children}
      <Menu.Root lazyMount positioning={{ placement: "bottom-end" }}>
        <Menu.Trigger asChild>
          <IconButton aria-label={ti("edit", title)} size="2xs" variant="ghost" cursor="pointer">
            <EllipsisIcon />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content maxH="60vh" overflowY="auto">
              {items.map((item) =>
                "items" in item ? (
                  <Menu.Root key={item.label} lazyMount positioning={{ placement: "right-start" }}>
                    <Menu.TriggerItem cursor="pointer">
                      <Span flex={1}>{item.label}</Span>
                      <ChevronRightIcon size="1em" />
                    </Menu.TriggerItem>
                    <Portal>
                      <Menu.Positioner>
                        <Menu.Content>{item.items.map(renderItem)}</Menu.Content>
                      </Menu.Positioner>
                    </Portal>
                  </Menu.Root>
                ) : (
                  renderItem(item)
                ),
              )}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </HStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = { edit: { en: "Edit: <1>", it: "Modifica: <1>" } };
