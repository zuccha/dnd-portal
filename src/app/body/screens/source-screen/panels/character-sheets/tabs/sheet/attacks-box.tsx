import { Box, chakra } from "@chakra-ui/react";
import { Fragment, useState, type ComponentProps } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate } from "~/i18n/i18n-string";
import { useI18nSystem } from "~/i18n/i18n-system";
import { cmToDistanceValue, useFormatCmWithUnit } from "~/measures/distance";
import { useActiveSourceCatalogue } from "~/models/catalogue/catalogue";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { attackProfiles } from "~/models/character-sheets/statistics/definitions";
import type { Weapon } from "~/models/resources/equipment/weapons/weapon";
import { weaponStore } from "~/models/resources/equipment/weapons/weapon-store";
import { serializeResourceLink } from "~/models/resources/resource-link";
import { useTranslateWeaponProperty } from "~/models/types/weapon-property";
import { formatNumber } from "~/utils/number";
import { equipmentIcon } from "../../components/equipment-area-icons";
import EquipmentAssignmentDialog from "../../components/equipment-assignment-dialog";
import EquipmentDescription from "../../components/equipment-description";
import { formatAdditionalDamage } from "../../components/format-damage";
import SheetDescription from "../../components/sheet-description";
import SheetGroupedTable from "../../components/sheet-grouped-table";
import SheetIconCheckbox from "../../components/sheet-icon-checkbox";
import StatisticMenu from "../../components/statistic-menu";
import StatisticValue, { type StatisticControls } from "../../components/statistic-value";
import { useEquipment } from "../../components/use-equipment";
import VersatileStatistic from "./versatile-statistic";

//------------------------------------------------------------------------------
// Attacks Box Props
//------------------------------------------------------------------------------

type AttacksBoxProps = {
  computed: ComputedCharacterSheet;
  editor: StatisticControls;
  onChange: ComponentProps<typeof EquipmentDescription>["onChange"];
};

//------------------------------------------------------------------------------
// Attacks Box
//------------------------------------------------------------------------------

export default function AttacksBox({ computed, editor, onChange }: AttacksBoxProps) {
  const { lang, t, ti } = useI18nLangContext(labels);
  const [expandedId, setExpandedId] = useState<string>();
  const { canEquip, dialog, equip } = useEquipment(
    computed.inventory,
    computed.equipment_capacity,
    onChange,
  );
  const catalogue = useActiveSourceCatalogue();
  const [system] = useI18nSystem();
  const unit = system === "metric" ? "m" : "ft";
  const formatDistance = useFormatCmWithUnit(unit);
  function rules(kind: "unarmed" | "grapple" | "shove") {
    const reach = formatDistance(150);
    if (kind === "unarmed") return ti("unarmed_rules", reach);
    const condition = catalogue.creature_condition.get(conditionIds[kind]);
    const name = t(kind === "grapple" ? "grappled" : "prone");
    return ti(`${kind}_rules`, reach, condition ? serializeResourceLink(condition, name) : name);
  }

  const property = useTranslateWeaponProperty(lang);
  const accent = { base: editor.palette[800], _dark: editor.palette[100] };
  const items = new Map(computed.inventory.items.map((item) => [item.id, item]));
  const groups = attackProfiles
    .map((profile) => {
      const rows = computed.attack_actions
        .filter((action) => action.profile === profile)
        .map((action) => {
          if (action.kind !== "weapon")
            return {
              action,
              name: t(action.kind === "unarmed" ? "unarmed_strike" : action.kind),
              notes: "",
            };
          const weapon = action.weapon;
          const name = items.get(action.item_id)?.name || translate(weapon.name, lang);
          const range =
            profile !== "melee_weapon" && weapon.range_short
              ? weapon.range_long
                ? `${formatNumber(cmToDistanceValue(weapon.range_short, unit), lang)}/${formatDistance(weapon.range_long)}`
                : formatDistance(weapon.range_short)
              : "";
          const notes = [range, weapon.properties.map(property).join(", ")]
            .filter(Boolean)
            .join(" · ");
          return { action, name, notes };
        });
      if (profile !== "unarmed") rows.sort((a, b) => a.name.localeCompare(b.name, lang));
      return { profile, rows };
    })
    .filter((group) => group.rows.length);
  return (
    <>
      <SheetGroupedTable
        title={t("attacks")}
        empty={t("empty")}
        actions={
          <Box display="flex" alignItems="center" h={8} w={8}>
            <StatisticMenu
              editor={editor}
              title={t("attacks")}
              items={attackProfiles.map((profile) => ({
                items: (["attack_bonus", "damage", "save_dc"] as const).map((key) => ({
                  label: t(key),
                  statistic: computed.attacks[profile][key],
                  target: `attacks.${profile}.${key}` as const,
                })),
                label: t(profile),
              }))}
            />
          </Box>
        }
      >
        {groups.length > 0 &&
          groups.map(({ profile, rows }, index) => (
            <chakra.tbody key={profile}>
              {index > 0 && (
                <chakra.tr aria-hidden="true">
                  <chakra.td colSpan={5} h={0.5} />
                </chakra.tr>
              )}
              <chakra.tr
                bg="bg.panel"
                borderWidth="thin"
                color="fg.muted"
                fontSize="xs"
                textAlign="start"
                textTransform="uppercase"
              >
                <chakra.th scope="col" w="1%" aria-label={t("equip")} />
                <chakra.th
                  scope="col"
                  px={3}
                  py={2}
                  color={accent}
                  fontWeight="bold"
                  textAlign="start"
                >
                  {t(profile)}
                </chakra.th>
                <chakra.th scope="col" fontWeight="normal" textAlign="end">
                  {t("attack")}
                </chakra.th>
                <chakra.th scope="col" fontWeight="normal" px={3} textAlign="start">
                  {t("damage")}
                </chakra.th>
                <chakra.th scope="col" fontWeight="normal" pe={3} textAlign="start">
                  {t("notes")}
                </chakra.th>
              </chakra.tr>
              {rows.map(({ action, name, notes }) => {
                const open = expandedId === action.id;
                const item = action.kind === "weapon" ? items.get(action.item_id) : undefined;
                const toggle = () => setExpandedId(open ? undefined : action.id);
                const save = action.resolution === "saving_throw";
                const damageType =
                  action.kind === "weapon" && action.weapon.damage_type
                    ? catalogue.damage_type.get(action.weapon.damage_type)
                    : undefined;
                const primaryType =
                  action.kind === "unarmed"
                    ? t("bludgeoning")
                    : damageType
                      ? translate(damageType.display_name, lang) || translate(damageType.name, lang)
                      : "";
                const gripBonus =
                  action.kind === "weapon" &&
                  action.attack_bonus_versatile &&
                  action.attack_bonus.contributions.some((c) =>
                    c.target_filters?.some((group) => group.all.some((f) => f.kind === "grip")),
                  );
                const type = save
                  ? ""
                  : [
                      primaryType,
                      formatAdditionalDamage(
                        action.damage.additional_damage,
                        catalogue.damage_type,
                        lang,
                      ),
                    ]
                      .filter(Boolean)
                      .join(" ");
                return (
                  <Fragment key={action.id}>
                    <chakra.tr
                      cursor="pointer"
                      onClick={(event) => {
                        const target = event.target as Element;
                        if (event.currentTarget.contains(target) && !target.closest("button"))
                          toggle();
                      }}
                      bg="bg.panel"
                      borderWidth="thin"
                      opacity={action.equipped ? 1 : 0.55}
                    >
                      <chakra.td
                        ps={3}
                        w="1%"
                        textAlign="center"
                        cursor="default"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {item && action.kind === "weapon" && (
                          <SheetIconCheckbox
                            checked={item.equipped}
                            disabled={!item.equipped && !canEquip(item.id)}
                            icon={equipmentIcon(item.equipment_area)}
                            label={`${t(item.equipped ? "unequip" : "equip")} · ${name}`}
                            palette={editor.palette}
                            size="xs"
                            onCheckedChange={(checked) => {
                              if (checked) equip(item.id, true);
                              else for (const id of action.equipped_ids) equip(id, false);
                            }}
                          />
                        )}
                      </chakra.td>
                      <chakra.td px={3} py={2} fontWeight="semibold" overflowWrap="anywhere">
                        <chakra.button
                          type="button"
                          textAlign="start"
                          cursor="pointer"
                          aria-expanded={open}
                          onClick={toggle}
                        >
                          {name}
                        </chakra.button>
                      </chakra.td>
                      <chakra.td
                        textAlign="end"
                        whiteSpace="nowrap"
                        color={accent}
                        fontWeight="semibold"
                      >
                        {save && `${t("dc")} `}
                        {gripBonus ? (
                          <VersatileStatistic
                            action={action}
                            editor={editor}
                            field="attack_bonus"
                          />
                        ) : (
                          <StatisticValue
                            editor={editor}
                            label={name}
                            signed={!save}
                            statistic={save ? action.save_dc : action.attack_bonus}
                            target={`attacks.${profile}.${save ? "save_dc" : "attack_bonus"}`}
                          />
                        )}
                      </chakra.td>
                      <chakra.td px={3}>
                        {save ? (
                          "—"
                        ) : action.kind === "weapon" && action.damage_versatile ? (
                          <VersatileStatistic
                            action={action}
                            field="damage"
                            suffix={type}
                            versatileSuffix={[
                              primaryType,
                              formatAdditionalDamage(
                                action.damage_versatile.additional_damage,
                                catalogue.damage_type,
                                lang,
                              ),
                            ]
                              .filter(Boolean)
                              .join(" ")}
                            editor={editor}
                          />
                        ) : (
                          <StatisticValue
                            editor={editor}
                            label={t("damage")}
                            statistic={action.damage}
                            suffix={type}
                            target={`attacks.${profile}.damage`}
                          />
                        )}
                      </chakra.td>
                      <chakra.td pe={3} color="fg.muted" fontSize="xs" overflowWrap="anywhere">
                        {save ? t("save") : notes}
                      </chakra.td>
                    </chakra.tr>
                    {open && (
                      <chakra.tr bg="bg.panel" borderWidth="thin">
                        <chakra.td colSpan={5} px={4}>
                          {action.kind === "weapon" ? (
                            item && (
                              <WeaponDescription
                                item={item}
                                onChange={onChange}
                                palette={editor.palette}
                                weapon={action.weapon}
                              />
                            )
                          ) : (
                            <SheetDescription text={rules(action.kind)} />
                          )}
                        </chakra.td>
                      </chakra.tr>
                    )}
                  </Fragment>
                );
              })}
            </chakra.tbody>
          ))}
      </SheetGroupedTable>
      {dialog && <EquipmentAssignmentDialog {...dialog} />}
    </>
  );
}

//------------------------------------------------------------------------------
// Weapon Description Props
//------------------------------------------------------------------------------

type WeaponDescriptionProps = Omit<ComponentProps<typeof EquipmentDescription>, "resource"> & {
  weapon: Weapon;
};

//------------------------------------------------------------------------------
// Weapon Description
//------------------------------------------------------------------------------

function WeaponDescription({ weapon, ...props }: WeaponDescriptionProps) {
  const context = weaponStore.useLocalizationContext(weapon);
  const resource = weaponStore.localizeResource({ ...weapon, benefits: [] }, context);
  return <EquipmentDescription {...props} resource={resource} />;
}

//------------------------------------------------------------------------------
// Unarmed Strike Conditions
//------------------------------------------------------------------------------

const conditionIds = {
  grapple: "59c0bb45-edcb-43be-b5e9-b8a3da981b05",
  shove: "59c0bb45-edcb-43be-b5e9-b8a3da981b0b",
};

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  attack: { en: "Attack", it: "Attacco" },
  attack_bonus: { en: "Attack Bonus", it: "Bonus di Attacco" },
  attacks: { en: "Attacks", it: "Attacchi" },
  bludgeoning: { en: "Bludgeoning", it: "Contundenti" },
  damage: { en: "Damage", it: "Danni" },
  dc: { en: "DC", it: "CD" },
  empty: { en: "No attacks", it: "Nessun attacco" },
  equip: { en: "Equip", it: "Equipaggia" },
  grapple: { en: "Grapple", it: "Afferrare" },
  grapple_rules: {
    en: "With a free hand, you can grapple a target within <1> that is no more than one size larger than you. It must succeed on a Strength or Dexterity saving throw (its choice) or become <2>. The same DC applies to escape attempts.",
    it: "Con una mano libera, il personaggio può afferrare un bersaglio entro <1> che sia al massimo di una taglia più grande di lui. Il bersaglio deve superare un tiro salvezza su Forza o Destrezza (a sua scelta), altrimenti è <2>. La stessa CD si applica ai tentativi di sfuggire alla presa.",
  },
  grappled: { en: "Grappled", it: "Afferrato" },
  melee_weapon: { en: "Melee Weapons", it: "Armi da Mischia" },
  notes: { en: "Notes", it: "Note" },
  prone: { en: "Prone", it: "Prono" },
  ranged_weapon: { en: "Ranged Weapons", it: "Armi a Distanza" },
  save: { en: "Strength or Dexterity save", it: "TS su Forza o Destrezza" },
  save_dc: { en: "Save DC", it: "CD del Tiro Salvezza" },
  shove: { en: "Shove", it: "Spinta" },
  shove_rules: {
    en: "Choose a target within <1> that is no more than one size larger than you. If it fails a Strength or Dexterity saving throw (its choice), you can push it <1> away or knock it <2>.",
    it: "Il personaggio sceglie un bersaglio entro <1> che sia al massimo di una taglia più grande di lui. Se il bersaglio fallisce un tiro salvezza su Forza o Destrezza (a sua scelta), il personaggio può spingerlo di <1> lontano da sé oppure renderlo <2>.",
  },
  thrown_weapon: { en: "Thrown Weapons", it: "Armi da Lancio" },
  unarmed: { en: "Unarmed", it: "Senz’Armi" },
  unequip: { en: "Unequip", it: "Disequipaggia" },
  unarmed_rules: {
    en: "Make a melee attack roll against a target within <1> using a punch, kick, headbutt, or similar blow. On a hit, the target takes Bludgeoning damage equal to 1 plus your Strength modifier.",
    it: "Il personaggio effettua un tiro per colpire in mischia contro un bersaglio entro <1> con un pugno, un calcio, una testata o un colpo simile. Se colpisce, infligge danni Contundenti pari a 1 più il suo modificatore di Forza.",
  },
  unarmed_strike: { en: "Unarmed Strike", it: "Colpo senz’Armi" },
};
