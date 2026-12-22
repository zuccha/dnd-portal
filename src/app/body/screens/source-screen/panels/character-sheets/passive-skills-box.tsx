import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import SheetBox from "./sheet-box";

//------------------------------------------------------------------------------
// Passive Skills Box
//------------------------------------------------------------------------------

export default function PassiveSkillsBox() {
  const { t } = useI18nLangContext(i18nContext);

  return <SheetBox title={t("passive_skills")} />;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const i18nContext = {
  passive_skills: { en: "Passive Skills", it: "Abilità Passive" },
};
