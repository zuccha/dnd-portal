import { IconButton, Popover, Portal, VStack } from "@chakra-ui/react";
import { SettingsIcon } from "lucide-react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import { type CreatureSkill, useCreatureSkillOptions } from "~/models/types/creature-skill";
import Checkbox from "~/ui/checkbox";
import SheetKeyValueBox from "../../components/sheet-key-value-box";
import StatisticMenu from "../../components/statistic-menu";
import StatisticValue from "../../components/statistic-value";
import type { StatisticControls } from "../../components/statistic-value";

//------------------------------------------------------------------------------
// Passive Skills Box Props
//------------------------------------------------------------------------------

type PassiveSkillsBoxProps = {
  editor: StatisticControls;
  enabledSkills: CreatureSkill[];
  onChange: (skills: CreatureSkill[]) => void;
  skills: ComputedCharacterSheet["skills"];
};

//------------------------------------------------------------------------------
// Passive Skills Box
//------------------------------------------------------------------------------

export default function PassiveSkillsBox({
  editor,
  enabledSkills,
  onChange,
  skills,
}: PassiveSkillsBoxProps) {
  const { t } = useI18nLangContext(i18nContext);
  const options = useCreatureSkillOptions();
  const rows = options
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

  const actions = (
    <StatisticMenu
      editor={editor}
      title={t("passive_skills")}
      items={options.map(({ label, value }) => ({
        label,
        statistic: skills[value].passive,
        target: `skills.${value}.passive`,
      }))}
    >
      <Popover.Root lazyMount positioning={{ placement: "bottom-end" }}>
        <Popover.Trigger asChild>
          <IconButton size="2xs" variant="ghost" aria-label={t("visible")} cursor="pointer">
            <SettingsIcon />
          </IconButton>
        </Popover.Trigger>
        <Portal>
          <Popover.Positioner>
            <Popover.Content w="fit-content">
              <Popover.Body maxH="60vh" overflowY="auto">
                <VStack align="stretch" gap={2}>
                  {options.map(({ label, value }) => (
                    <Checkbox
                      key={value}
                      label={label}
                      value={enabledSkills.includes(value)}
                      onValueChange={(checked) =>
                        onChange(
                          checked
                            ? [...enabledSkills, value]
                            : enabledSkills.filter((skill) => skill !== value),
                        )
                      }
                    />
                  ))}
                </VStack>
              </Popover.Body>
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      </Popover.Root>
    </StatisticMenu>
  );
  return <SheetKeyValueBox actions={actions} rows={rows} title={t("passive_skills")} />;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  visible: { en: "Visible passive skills", it: "Abilità passive visibili" },
  passive_skills: { en: "Passives", it: "Passive" },
};
