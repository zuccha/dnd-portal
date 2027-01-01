import { chakra } from "@chakra-ui/react";
import { Fragment, useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { I18nString } from "~/i18n/i18n-string";
import { useI18nSystem } from "~/i18n/i18n-system";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import { activationTypeSchema } from "~/models/character-sheets/benefit";
import { benefitLabels } from "~/models/character-sheets/benefits/labels";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { equipment } from "~/models/character-sheets/inventory";
import { contextualBenefitText } from "~/models/resources/describe-benefits";
import { localizeResourceText } from "~/models/resources/localized-resource";
import { useTranslateCreatureAbilityShort } from "~/models/types/creature-ability";
import Tooltip from "~/ui/tooltip";
import type { Palette } from "~/utils/palette";
import BenefitCounters from "../../components/benefit-counters";
import BenefitUses from "../../components/benefit-uses";
import SheetDescription from "../../components/sheet-description";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import { useFormatRecharge } from "../../components/use-format-recharge";
import { useChoiceText } from "../../use-choice-text";

//------------------------------------------------------------------------------
// Activatable Benefits Box Props
//------------------------------------------------------------------------------

type ActivatableBenefitsBoxProps = {
  spells: ComputedCharacterSheet["spells"];
  inventory: CharacterSheet["inventory"];
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  palette: Palette;
  activatableBenefits: ComputedCharacterSheet["activatable_benefits"];
};

//------------------------------------------------------------------------------
// Activatable Benefits Box
//------------------------------------------------------------------------------

export default function ActivatableBenefitsBox({
  activatableBenefits,
  spells,
  inventory,
  onChange,
  palette,
}: ActivatableBenefitsBoxProps) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const formatRecharge = useFormatRecharge();
  const [system] = useI18nSystem();
  const [expandedId, setExpandedId] = useState<string>();
  const interpolate = useChoiceText(lang);
  const catalogue = useActiveSourceCatalogue();
  const abilityLabel = useTranslateCreatureAbilityShort(lang);

  function spellText(spell: ActivatableBenefitsBoxProps["spells"][number]) {
    const name = localized(catalogue.spell.get(spell.spell_id)?.name) || t("unnamed");
    const options = spell.casting_options.map(({ ability, attack_bonus, save_dc }) =>
      [
        ability && abilityLabel(ability),
        save_dc !== undefined && `${t("dc")} ${save_dc}`,
        attack_bonus !== undefined &&
          `${t("attack")} ${attack_bonus >= 0 ? "+" : ""}${attack_bonus}`,
      ]
        .filter(Boolean)
        .join(" · "),
    );
    return [`[[spell:${spell.spell_id}:${name}]]`, options.join(" / ")].filter(Boolean).join(" · ");
  }
  function localized(name?: I18nString) {
    return (
      name?.[lang]?.trim() ||
      Object.values(name ?? {})
        .find((value) => value?.trim())
        ?.trim()
    );
  }

  function originName(
    origin: ActivatableBenefitsBoxProps["activatableBenefits"][number]["origin"],
  ) {
    if (origin.kind === "equipment") {
      const item = inventory.items.find((entry) => entry.id === origin.id);
      return item && (item.name || localized(equipment(item.equipment_id, catalogue)?.name));
    }
    if (origin.kind === "custom") return undefined;
    const kind = origin.kind === "option" ? "character_option" : origin.kind;
    return localized(catalogue[kind].get(origin.id)?.name);
  }

  const active = activatableBenefits
    .filter(
      (row) =>
        row.status === "applied" ||
        (row.origin.kind === "equipment" && row.status === "condition_not_met"),
    )
    .map(({ name, ...row }) => ({
      ...row,
      label: [originName(row.origin) || t("unnamed"), localized(name)].filter(Boolean).join(" · "),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));

  return (
    <SheetGroupedTable title={t("activatable_benefits")} empty={t("empty")}>
      {active.length > 0 &&
        activationTypeSchema.options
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
                {rows.map((row) => {
                  const { choices, description, id, label, counters } = row;
                  const multiple = counters.length > 1;
                  const descriptionText = interpolate(
                    contextualBenefitText(
                      localizeResourceText(description, { lang, system }),
                      "benefit",
                    ),
                    choices,
                  );
                  const granted = spells.filter(
                    ({ origin }) =>
                      "benefit_id" in origin &&
                      origin.benefit_id === row.origin.benefit_id &&
                      origin.grant_path === row.origin.grant_path &&
                      origin.id === row.origin.id,
                  );
                  const text = [descriptionText, ...granted.map(spellText)]
                    .filter(Boolean)
                    .join("\n");
                  const expandable = !!text || multiple;
                  const circumstance = row.circumstance?.[lang];
                  const name = (
                    <chakra.span
                      textDecoration={circumstance ? "underline dotted" : undefined}
                      textUnderlineOffset="0.16em"
                    >
                      {label}
                    </chakra.span>
                  );
                  const open = expandedId === id;
                  const unavailable = row.status !== "applied";
                  return (
                    <Fragment key={id}>
                      <chakra.tr
                        bg="bg.panel"
                        borderWidth="thin"
                        opacity={unavailable ? 0.55 : 1}
                        cursor={expandable ? "pointer" : undefined}
                        onClick={(event) => {
                          if (!expandable || (event.target as HTMLElement).closest("input")) return;
                          setExpandedId(open ? undefined : id);
                        }}
                      >
                        <chakra.td w="1%" whiteSpace="nowrap" px={3} py={2} textAlign="center">
                          <chakra.fieldset disabled={unavailable} border="none" p={0} m={0}>
                            {multiple ? (
                              t("multiple")
                            ) : (
                              <BenefitUses
                                counter={counters[0]}
                                label={label}
                                onChange={onChange}
                                palette={palette}
                              />
                            )}
                          </chakra.fieldset>
                        </chakra.td>
                        <chakra.td py={2} fontWeight="semibold" overflowWrap="anywhere">
                          <Tooltip content={circumstance} disabled={!circumstance} showArrow>
                            {expandable ? (
                              <chakra.button
                                type="button"
                                textAlign="start"
                                cursor="pointer"
                                aria-expanded={open}
                              >
                                {name}
                              </chakra.button>
                            ) : (
                              name
                            )}
                          </Tooltip>
                        </chakra.td>
                        <chakra.td px={3} py={2} textAlign="end" color="fg.muted">
                          {(!multiple && formatRecharge(counters[0]?.recharge ?? [])) || "—"}
                        </chakra.td>
                      </chakra.tr>
                      {expandable && open && (
                        <chakra.tr bg="bg.panel" borderWidth="thin">
                          <chakra.td colSpan={3} px={4}>
                            {multiple && (
                              <chakra.fieldset disabled={unavailable}>
                                <BenefitCounters
                                  counters={counters}
                                  palette={palette}
                                  onChange={onChange}
                                />
                              </chakra.fieldset>
                            )}
                            {text && <SheetDescription text={text} />}
                          </chakra.td>
                        </chakra.tr>
                      )}
                    </Fragment>
                  );
                })}
              </chakra.tbody>
            );
          })}
    </SheetGroupedTable>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  ...benefitLabels,
  activatable_benefits: { en: "Benefits", it: "Benefici" },
  action: { en: "Actions", it: "Azioni" },
  attack: { en: "Attack", it: "Attacco" },
  bonus_action: { en: "Bonus Actions", it: "Azioni Bonus" },
  dc: { en: "DC", it: "CD" },
  empty: { en: "No active capabilities", it: "Nessuna capacità attivabile" },
  free: { en: "Free Actions", it: "Azioni Gratuite" },
  reaction: { en: "Reactions", it: "Reazioni" },
  multiple: { en: "Counters", it: "Contatori" },
  recharge: { en: "Recharge", it: "Ricarica" },
  special: { en: "Special Activations", it: "Attivazioni Speciali" },
  unnamed: { en: "Unnamed", it: "Senza nome" },
  uses: { en: "Uses", it: "Usi" },
};
