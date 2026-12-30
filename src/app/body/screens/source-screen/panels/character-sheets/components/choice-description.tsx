import { useI18nLang } from "~/i18n/i18n-lang";
import type { ResolvedChoice } from "~/models/character-sheets/choices/resolve";
import { choiceReferencePattern } from "~/models/character-sheets/choices/text";
import { useChoiceText } from "../use-choice-text";
import SheetDescription from "./sheet-description";

//------------------------------------------------------------------------------
// Choice Description Props
//------------------------------------------------------------------------------

type ChoiceDescriptionProps = { answers: ResolvedChoice[]; text: string; unpadded?: boolean };

//------------------------------------------------------------------------------
// Choice Description
//------------------------------------------------------------------------------

export default function ChoiceDescription({ answers, text, unpadded }: ChoiceDescriptionProps) {
  const [lang] = useI18nLang();
  const interpolate = useChoiceText(lang);
  const selections: { key: string; value: string; complete: boolean }[] = [];
  const description = text.replace(choiceReferencePattern, (match, key) => {
    const answer = answers.find((a) => a.choice.key === key && a.status !== "inactive");
    const value = interpolate(match, answers, "name");
    if (!answer || !value) return value;
    const token = `choice${selections.length}`;
    const [first, ...rest] = value.split("\n");
    selections.push({ key: token, value: first!, complete: answer.status === "complete" });
    return [`[[#${token}]]`, ...rest].join("\n");
  });
  return description ? (
    <SheetDescription unpadded={unpadded} selections={selections} text={description} />
  ) : null;
}
