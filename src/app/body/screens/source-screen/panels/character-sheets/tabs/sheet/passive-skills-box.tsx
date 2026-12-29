import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { type CreatureSkill, useCreatureSkillOptions } from "~/models/types/creature-skill";
import SheetKeyValueBox from "../../components/sheet-key-value-box";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Passive Skills Box Props
//------------------------------------------------------------------------------

type PassiveSkillsBoxProps = {
  editor: StatisticControls;
  enabledSkills: CreatureSkill[];
  skills: ComputedCharacterSheet["skills"];
};

//------------------------------------------------------------------------------
// Passive Skills Box
//------------------------------------------------------------------------------

export default function PassiveSkillsBox({ editor, enabledSkills, skills }: PassiveSkillsBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const rows = useCreatureSkillOptions()
    .filter(({ value }) => enabledSkills.includes(value))
    .map(({ label, value }) => ({
      key: value,
      label,
      value: (
        <StatisticValue
          editor={editor}
          target={`skills.${value}.passive`}
          label={`${t("passive_skills")}: ${label}`}
          statistic={skills[value].passive}
        />
      ),
    }));

  return <SheetKeyValueBox rows={rows} title={t("passive_skills")} />;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  passive_skills: { en: "Passives", it: "Passive" },
};
