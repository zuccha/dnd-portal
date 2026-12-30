import { chakra } from "@chakra-ui/react";
import { Fragment, useState, type ReactNode } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Palette } from "~/utils/palette";
import SheetGroupedTable from "../../components/sheet-grouped-table";

//------------------------------------------------------------------------------
// Capabilities Table Props
//------------------------------------------------------------------------------

type CapabilitiesTableProps = {
  empty: string;
  actions?: ReactNode;
  groups: {
    id: string;
    label: string;
    rows: {
      actions: ReactNode;
      revoked: boolean;
      details: ReactNode;
      id: string;
      level: number | null;
      name: string;
      source: ReactNode;
      warning?: ReactNode;
    }[];
  }[];
  palette: Palette;
  title: string;
};

//------------------------------------------------------------------------------
// Capabilities Table
//------------------------------------------------------------------------------

export default function CapabilitiesTable({
  empty,
  actions,
  groups,
  palette,
  title,
}: CapabilitiesTableProps) {
  const { t } = useI18nLangContext(labels);
  const [expanded, setExpanded] = useState<string>();
  const sections = groups.filter((group) => group.rows.length);
  return (
    <SheetGroupedTable title={title} actions={actions} empty={<em>{empty}</em>}>
      {sections.length > 0 &&
        sections.map(({ id, label, rows }, index) => (
          <chakra.tbody key={id}>
            {index > 0 && (
              <chakra.tr aria-hidden="true">
                <chakra.td colSpan={4} h={0.5} />
              </chakra.tr>
            )}
            <chakra.tr
              bg="bg.panel"
              borderWidth="thin"
              color="fg.muted"
              fontSize="xs"
              textTransform="uppercase"
            >
              <chakra.th
                scope="col"
                px={3}
                py={2}
                textAlign="start"
                fontWeight="bold"
                color={{ base: palette[800], _dark: palette[100] }}
              >
                {label}
              </chakra.th>
              <chakra.th scope="col" px={3} py={2} textAlign="end" fontWeight="normal">
                {t("source")}
              </chakra.th>
              <chakra.th scope="col" px={3} py={2} textAlign="end" fontWeight="normal">
                {t("level")}
              </chakra.th>
              <chakra.th aria-label={t("actions")} w="1%" />
            </chakra.tr>
            {rows.map((row) => {
              const open = expanded === row.id;
              return (
                <Fragment key={row.id}>
                  <chakra.tr
                    bg="bg.panel"
                    borderWidth="thin"
                    className="group"
                    cursor="pointer"
                    onClick={(event) => {
                      if (!(event.target as HTMLElement).closest("a"))
                        setExpanded(open ? undefined : row.id);
                    }}
                  >
                    <chakra.td px={3} py={2} fontWeight="semibold" overflowWrap="anywhere">
                      <chakra.button
                        type="button"
                        textAlign="start"
                        cursor="pointer"
                        color={row.revoked ? "fg.muted" : undefined}
                        textDecoration={row.revoked ? "line-through" : undefined}
                        aria-expanded={open}
                      >
                        {row.name}
                      </chakra.button>
                      {row.warning}
                    </chakra.td>
                    <chakra.td
                      px={3}
                      py={2}
                      textAlign="end"
                      color="fg.muted"
                      w="1%"
                      whiteSpace={{ md: "nowrap" }}
                    >
                      {row.source}
                    </chakra.td>
                    <chakra.td px={3} py={2} textAlign="end" color="fg.muted" w="1%">
                      {row.level ?? "—"}
                    </chakra.td>
                    <chakra.td px={1} onClick={(e) => e.stopPropagation()}>
                      {row.actions}
                    </chakra.td>
                  </chakra.tr>
                  {open && (
                    <chakra.tr bg="bg.panel" borderWidth="thin">
                      <chakra.td colSpan={4} px={4}>
                        {row.details}
                      </chakra.td>
                    </chakra.tr>
                  )}
                </Fragment>
              );
            })}
          </chakra.tbody>
        ))}
    </SheetGroupedTable>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  actions: { en: "Actions", it: "Azioni" },
  level: { en: "Lvl.", it: "Liv." },
  source: { en: "Source", it: "Provenienza" },
};
