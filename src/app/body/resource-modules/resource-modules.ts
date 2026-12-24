import { resourceModule as actionOptions } from "./action-options/action-options-module";
import { resourceModule as actions } from "./actions/actions-module";
import { resourceModule as attitudes } from "./attitudes/attitudes-module";
import { resourceModule as backgrounds } from "./backgrounds/backgrounds-module";
import { resourceModule as calendars } from "./calendars/calendars-module";
import { resourceModule as campaignSessions } from "./campaign-sessions/campaign-sessions-module";
import { resourceModule as characterClasses } from "./character-classes/character-classes-module";
import { resourceModule as characterOptionTypes } from "./character-option-types/character-option-types-module";
import { resourceModule as characterOptions } from "./character-options/character-options-module";
import { resourceModule as characterSubclasses } from "./character-subclasses/character-subclasses-module";
import { resourceModule as chronicleEntries } from "./chronicle-entries/chronicle-entries-module";
import { resourceModule as creatureConditions } from "./creature-conditions/creature-conditions-module";
import { resourceModule as creatureFamilies } from "./creature-families/creature-families-module";
import { resourceModule as creatureTags } from "./creature-tags/creature-tags-module";
import { resourceModule as creatures } from "./creatures/creatures-module";
import { resourceModule as damageTypes } from "./damage-types/damage-types-module";
import { resourceModule as deities } from "./deities/deities-module";
import { resourceModule as deityDomains } from "./deity-domains/deity-domains-module";
import { resourceModule as armors } from "./equipment/armors/armors-module";
import { resourceModule as items } from "./equipment/items/items-module";
import { resourceModule as tools } from "./equipment/tools/tools-module";
import { resourceModule as weapons } from "./equipment/weapons/weapons-module";
import { resourceModule as eras } from "./eras/eras-module";
import { resourceModule as factions } from "./factions/factions-module";
import { resourceModule as feats } from "./feats/feats-module";
import { resourceModule as features } from "./features/features-module";
import { resourceModule as hazards } from "./hazards/hazards-module";
import { resourceModule as languages } from "./languages/languages-module";
import { resourceModule as armorModifiers } from "./modifiers/equipment/armors/armor-modifiers-module";
import { resourceModule as itemModifiers } from "./modifiers/equipment/items/item-modifiers-module";
import { resourceModule as toolModifiers } from "./modifiers/equipment/tools/tool-modifiers-module";
import { resourceModule as weaponModifiers } from "./modifiers/equipment/weapons/weapon-modifiers-module";
import { resourceModule as mounts } from "./mounts/mounts-module";
import { resourceModule as npcs } from "./npcs/npcs-module";
import { resourceModule as pcs } from "./pcs/pcs-module";
import { resourceModule as places } from "./places/places-module";
import { resourceModule as planes } from "./planes/planes-module";
import { resourceModule as relics } from "./relics/relics-module";
import { resourceModule as services } from "./services/services-module";
import { resourceModule as species } from "./species/species-module";
import { resourceModule as spells } from "./spells/spells-module";
import { resourceModule as vehicles } from "./vehicles/vehicles-module";
import { resourceModule as weaponMasteries } from "./weapon-masteries/weapon-masteries-module";
import type { ResourceModule } from "./resource-module";

//------------------------------------------------------------------------------
// Resource Modules
//------------------------------------------------------------------------------

export const resourceModules: ResourceModule[] = [
  actionOptions,
  actions,
  armorModifiers,
  armors,
  attitudes,
  backgrounds,
  calendars,
  campaignSessions,
  chronicleEntries,
  characterClasses,
  characterOptions,
  characterOptionTypes,
  characterSubclasses,
  creatureConditions,
  damageTypes,
  creatureFamilies,
  creatureTags,
  creatures,
  deities,
  eras,
  deityDomains,
  factions,
  feats,
  features,
  hazards,
  itemModifiers,
  items,
  languages,
  mounts,
  npcs,
  pcs,
  places,
  planes,
  relics,
  services,
  species,
  spells,
  toolModifiers,
  tools,
  vehicles,
  weaponMasteries,
  weaponModifiers,
  weapons,
];
