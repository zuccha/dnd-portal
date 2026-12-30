import { Dialog, Portal, SimpleGrid } from "@chakra-ui/react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { baseAbilityScores } from "~/models/character-sheets/base-ability-scores";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import { type CreatureAbility, useTranslateCreatureAbility } from "~/models/types/creature-ability";
import Button from "~/ui/button";
import Field from "~/ui/field";
import NumberInput from "~/ui/number-input";

//------------------------------------------------------------------------------
// Ability Scores Editor Props
//------------------------------------------------------------------------------

type AbilityScoresEditorProps = {
  base: CharacterSheet["base"];
  onClose: () => void;
  onSave: (changes: Partial<Record<CreatureAbility, number>>) => void;
};

//------------------------------------------------------------------------------
// Ability Scores Editor
//------------------------------------------------------------------------------

export default function AbilityScoresEditor({ base, onClose, onSave }: AbilityScoresEditorProps) {
  const { lang, t } = useI18nLangContext(labels);
  const translate = useTranslateCreatureAbility(lang);
  const [changes, setChanges] = useState<Partial<Record<CreatureAbility, number>>>({});
  const scores = baseAbilityScores(base);
  const valid = Object.values(changes).every(isScore);
  const changed = scores.some(
    ({ ability, value }) => changes[ability] !== undefined && changes[ability] !== Number(value),
  );
  return (
    <Dialog.Root
      open
      placement="center"
      scrollBehavior="inside"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{t("title")}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <SimpleGrid columns={{ base: 2, sm: 3 }} gap={3}>
                {scores.map(({ ability, value }) => {
                  const label = translate(ability);
                  const score = changes[ability] ?? Number(value);
                  return (
                    <Field key={ability} label={label}>
                      {Number.isFinite(score) ? (
                        <NumberInput
                          size="sm"
                          w="full"
                          inputProps={{ "aria-label": label }}
                          invalid={!isScore(score)}
                          value={score}
                          onValueChange={(next) =>
                            setChanges((previous) => ({ ...previous, [ability]: next }))
                          }
                        />
                      ) : (
                        value
                      )}
                    </Field>
                  );
                })}
              </SimpleGrid>
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={!valid || !changed}
                onClick={() => {
                  onSave(changes);
                  onClose();
                }}
              >
                {t("save")}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

//------------------------------------------------------------------------------
// Valid Score
//------------------------------------------------------------------------------

function isScore(value: number) {
  return Number.isSafeInteger(value) && value > 0;
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  cancel: { en: "Cancel", it: "Annulla" },
  save: { en: "Save", it: "Salva" },
  title: { en: "Base ability scores", it: "Punteggi base delle caratteristiche" },
};
