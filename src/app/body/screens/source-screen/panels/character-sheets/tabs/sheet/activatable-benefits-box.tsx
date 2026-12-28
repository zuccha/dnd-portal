import { Box, HStack, Text, VStack, chakra } from "@chakra-ui/react";
import { Fragment, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import { useI18nSystem } from "~/i18n/i18n-system";
import { activationTypeSchema } from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { localizeResourceText } from "~/models/resources/localized-resource";
import type { Palette } from "~/utils/palette";
import SheetDescription from "../../components/sheet-description";
import SheetNumberInput from "../../components/sheet-number-input";
import { useChoiceText } from "../../use-choice-text";

//------------------------------------------------------------------------------
// Activatable Benefits Box Props
//------------------------------------------------------------------------------

type ActivatableBenefitsBoxProps = {
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
  activatableBenefits: ComputedCharacterSheet["activatable_benefits"];
};

//------------------------------------------------------------------------------
// Activatable Benefits Box
//------------------------------------------------------------------------------

export default function ActivatableBenefitsBox({
  activatableBenefits,
  onChange,
  palette,
}: ActivatableBenefitsBoxProps) {
  const { lang, t, ti } = useI18nLangContext(i18nContext);
  const [system] = useI18nSystem();
  const [expandedId, setExpandedId] = useState<string>();
  const interpolate = useChoiceText(lang);
  const active = activatableBenefits
    .filter((row) => row.status === "applied")
    .map(({ name, ...row }) => ({
      ...row,
      label: translate(name, lang, Object.values(name).find(Boolean) ?? t("unnamed")),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));

  function spend(id: string, value: number | boolean[]) {
    onChange((sheet) => {
      const spent_uses = { ...sheet.spent_uses };
      if (typeof value === "number" ? value > 0 : value.some(Boolean)) spent_uses[id] = value;
      else delete spent_uses[id];
      return { ...sheet, spent_uses };
    });
  }
  return (
    <VStack align="stretch" gap={0.5}>
      <Text
        as="h2"
        bg="bg.panel"
        borderWidth="thin"
        roundedTop="md"
        fontSize="xs"
        fontWeight="bold"
        h={8}
        alignContent="center"
        textAlign="center"
        textTransform="uppercase"
      >
        {t("activatable_benefits")}
      </Text>
      {!active.length && (
        <Text bg="bg.panel" borderWidth="thin" p={2} fontSize="sm" color="fg.muted">
          {t("empty")}
        </Text>
      )}
      {active.length > 0 && (
        <chakra.table
          w="full"
          borderCollapse="collapse"
          fontSize="sm"
          aria-label={t("activatable_benefits")}
        >
          {activationTypeSchema.options
            .map((type) => ({ rows: active.filter((row) => row.activation === type), type }))
            .filter(({ rows }) => rows.length > 0)
            .map(({ rows, type }, index) => {
              return (
                <chakra.tbody key={type}>
                  {index > 0 && (
                    <chakra.tr aria-hidden="true">
                      <chakra.td colSpan={3} h={0.5} />
                    </chakra.tr>
                  )}
                  <chakra.tr
                    bg="bg.panel"
                    borderWidth="thin"
                    color="fg.muted"
                    fontSize="xs"
                    textTransform="uppercase"
                  >
                    <chakra.th scope="col" px={3} py={2} textAlign="center" fontWeight="normal">
                      {t("uses")}
                    </chakra.th>
                    <chakra.th
                      scope="col"
                      py={2}
                      textAlign="start"
                      fontWeight="bold"
                      color={{ base: palette[800], _dark: palette[100] }}
                    >
                      {t(type)}
                    </chakra.th>
                    <chakra.th scope="col" px={3} py={2} textAlign="end" fontWeight="normal">
                      {t("recharge")}
                    </chakra.th>
                  </chakra.tr>
                  {rows.map(
                    ({
                      checked,
                      choices,
                      description,
                      id,
                      invalidLimit,
                      label,
                      maximum,
                      spent,
                      recharge,
                    }) => {
                      const text = interpolate(
                        localizeResourceText(description, { lang, system }),
                        choices,
                      );
                      const open = expandedId === id;
                      const used = Math.min(spent, maximum ?? 0);
                      const compact = checked && checked.length > 3;
                      return (
                        <Fragment key={id}>
                          <chakra.tr
                            bg="bg.panel"
                            borderWidth="thin"
                            cursor={text ? "pointer" : undefined}
                            onClick={(event) => {
                              if (!text || (event.target as HTMLElement).closest("input")) return;
                              setExpandedId(open ? undefined : id);
                            }}
                          >
                            <chakra.td w="1%" whiteSpace="nowrap" px={3} py={2} textAlign="center">
                              {maximum === undefined ? (
                                <Text color="fg.muted">
                                  {invalidLimit ? t("invalid") : t("unlimited")}
                                </Text>
                              ) : checked ? (
                                <HStack h={4} justify="center" gap={compact ? 0.5 : 1}>
                                  {checked.map((isChecked, i) => (
                                    <chakra.input
                                      key={i}
                                      type="checkbox"
                                      cursor="pointer"
                                      boxSize={compact ? 3.5 : 4}
                                      flexShrink={0}
                                      accentColor={palette[700]}
                                      aria-label={ti("use", label, String(i + 1))}
                                      checked={isChecked}
                                      onChange={(e) => {
                                        const next = [...checked];
                                        next[i] = e.target.checked;
                                        spend(id, next);
                                      }}
                                    />
                                  ))}
                                </HStack>
                              ) : (
                                <HStack gap={0} justify="center">
                                  <SheetNumberInput
                                    label={ti("spent", label)}
                                    max={maximum}
                                    onValueChange={(value) => spend(id, Math.min(value, maximum))}
                                    size="sm"
                                    value={used}
                                  />
                                  <Text color="fg.muted">/{maximum}</Text>
                                </HStack>
                              )}
                            </chakra.td>
                            <chakra.td py={2} fontWeight="semibold" overflowWrap="anywhere">
                              {text ? (
                                <chakra.button
                                  type="button"
                                  textAlign="start"
                                  cursor="pointer"
                                  aria-expanded={open}
                                >
                                  {label}
                                </chakra.button>
                              ) : (
                                label
                              )}
                            </chakra.td>
                            <chakra.td px={3} py={2} textAlign="end" color="fg.muted">
                              {recharge ? t(recharge) : "—"}
                            </chakra.td>
                          </chakra.tr>
                          {text && open && (
                            <chakra.tr bg="bg.panel" borderWidth="thin">
                              <chakra.td colSpan={3}>
                                <SheetDescription text={text} />
                              </chakra.td>
                            </chakra.tr>
                          )}
                        </Fragment>
                      );
                    },
                  )}
                </chakra.tbody>
              );
            })}
        </chakra.table>
      )}
      <Box bg="bg.panel" borderWidth="thin" roundedBottom="md" h={8} />
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...benefitLabels,
  activatable_benefits: { en: "Activatable Capabilities", it: "Capacità Attivabili" },
  action: { en: "Actions", it: "Azioni" },
  bonus_action: { en: "Bonus Actions", it: "Azioni Bonus" },
  empty: { en: "No active capabilities", it: "Nessuna capacità attivabile" },
  free: { en: "Free Actions", it: "Azioni Gratuite" },
  invalid: { en: "Invalid limit", it: "Limite non valido" },
  reaction: { en: "Reactions", it: "Reazioni" },
  recharge: { en: "Recharge", it: "Ricarica" },
  special: { en: "Special Activations", it: "Attivazioni Speciali" },
  spent: { en: "<1>: spent uses", it: "<1>: utilizzi spesi" },
  unlimited: { en: "At will", it: "A volontà" },
  unnamed: { en: "Unnamed", it: "Senza nome" },
  use: { en: "<1>: use <2> spent", it: "<1>: utilizzo <2> speso" },
  uses: { en: "Uses", it: "Usi" },
};
