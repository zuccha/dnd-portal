import { Button, Center, Text } from "@chakra-ui/react";
import { ArrowLeftIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { translate, type I18nString } from "~/i18n/i18n-string";
import type { ResourceKind } from "~/models/types/resource-kind";
import PageTitle from "~/navigation/page-title";

//------------------------------------------------------------------------------
// Resource Detail Not Found
//------------------------------------------------------------------------------

export default function ResourceDetailNotFound({
  kind,
  message,
  to,
}: {
  kind?: ResourceKind;
  message?: string;
  to?: string;
}) {
  const { lang, t } = useI18nLangContext(i18nContext);
  const navigate = useNavigate();
  const resourceLabel = kind ? translate(resourcePluralLabels[kind], lang) : undefined;

  return (
    <>
      <PageTitle title={message ?? t("not_found")} />
      <Center flexDirection="column" gap={4} h="full" textAlign="center">
        <Text role="alert" fontSize="lg">
          {message ?? t("not_found")}
        </Text>
        {resourceLabel && to && (
          <Button onClick={() => navigate(to)} variant="outline">
            <ArrowLeftIcon style={{ height: 14, width: 14 }} />
            {resourceLabel}
          </Button>
        )}
      </Center>
    </>
  );
}

//------------------------------------------------------------------------------
// Resource Plural Labels
//------------------------------------------------------------------------------

const resourcePluralLabels: Record<ResourceKind, I18nString> = {
  action: { en: "Actions", it: "Azioni" },
  action_option: { en: "Action Options", it: "Opzioni d'Azione" },
  armor: { en: "Armors", it: "Armature" },
  armor_modifier: { en: "Armor Variants", it: "Varianti armature" },
  attitude: { en: "Attitudes", it: "Atteggiamenti" },
  background: { en: "Backgrounds", it: "Background" },
  calendar: { en: "Calendars", it: "Calendari" },
  campaign_session: { en: "Campaign Sessions", it: "Sessioni" },
  chronicle_entry: { en: "Events", it: "Eventi" },
  character_class: { en: "Classes", it: "Classi" },
  character_option: { en: "Character Options", it: "Opzioni del Personaggio" },
  character_option_type: { en: "Option Types", it: "Tipi di Opzione" },
  character_subclass: { en: "Subclasses", it: "Sottoclassi" },
  creature: { en: "Creatures", it: "Creature" },
  creature_condition: { en: "Conditions", it: "Condizioni" },
  damage_type: { en: "Damage Types", it: "Tipi di Danno" },
  creature_family: { en: "Creature Families", it: "Famiglie di creature" },
  creature_tag: { en: "Groups", it: "Gruppi" },
  deity: { en: "Deities", it: "Divinità" },
  deity_domain: { en: "Domains", it: "Domini" },
  era: { en: "Eras", it: "Epoche" },
  faction: { en: "Factions", it: "Fazioni" },
  npc: { en: "NPCs", it: "PNG" },
  pc: { en: "Player Characters", it: "PG" },
  feat: { en: "Feats", it: "Talenti" },
  feature: { en: "Features", it: "Privilegi" },
  hazard: { en: "Hazards", it: "Pericoli" },
  item: { en: "Items", it: "Oggetti" },
  item_modifier: { en: "Item Variants", it: "Varianti oggetti" },
  language: { en: "Languages", it: "Lingue" },
  mount: { en: "Mounts", it: "Cavalcature" },
  plane: { en: "Planes", it: "Piani" },
  place: { en: "Places", it: "Luoghi" },
  relic: { en: "Relics", it: "Reliquie" },
  service: { en: "Services", it: "Servizi" },
  species: { en: "Species", it: "Specie" },
  spell: { en: "Spells", it: "Incantesimi" },
  tool: { en: "Tools", it: "Strumenti" },
  tool_modifier: { en: "Tool Variants", it: "Varianti strumenti" },
  vehicle: { en: "Vehicles", it: "Veicoli" },
  weapon: { en: "Weapons", it: "Armi" },
  weapon_mastery: { en: "Weapon Masteries", it: "Padronanze d'Armi" },
  weapon_modifier: { en: "Weapon Variants", it: "Varianti armi" },
};

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  not_found: {
    en: "This resource could not be found.",
    it: "Impossibile trovare questa risorsa.",
  },
};
