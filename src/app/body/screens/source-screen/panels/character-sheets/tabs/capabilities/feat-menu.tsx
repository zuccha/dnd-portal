import { IconButton, Menu, Portal } from "@chakra-ui/react";
import { EllipsisIcon } from "lucide-react";
import { useState } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { CharacterSheet } from "~/models/character-sheets/character-sheet";
import type { ComputedCharacterSheet } from "~/models/character-sheets/computed-character-sheet";
import ConfirmationDialog from "~/ui/confirmation-dialog";
import { createUuid } from "~/utils/uuid";

//------------------------------------------------------------------------------
// Feat Menu Props
//------------------------------------------------------------------------------

type FeatMenuProps = {
  grant: ComputedCharacterSheet["feats"][number];
  name: string;
  onChange: (update: (sheet: CharacterSheet) => CharacterSheet) => void;
  onEdit: () => void;
};

//------------------------------------------------------------------------------
// Feat Menu
//------------------------------------------------------------------------------

export default function FeatMenu({ grant, name, onChange, onEdit }: FeatMenuProps) {
  const { t, ti } = useI18nLangContext(labels);
  const [confirm, setConfirm] = useState(false);
  const { origin, path, revoked } = grant;
  const manual = origin.kind === "custom";
  const action = manual ? "remove" : "revoke";
  function restore() {
    onChange((sheet) => ({
      ...sheet,
      custom: sheet.custom.filter(
        (entry) =>
          entry.target !== "feats" || entry.operation !== "revoke" || entry.grant_path !== path,
      ),
    }));
  }
  function remove() {
    const id = createUuid();
    onChange((sheet) => {
      if (origin.kind !== "custom")
        return {
          ...sheet,
          custom: [
            ...sheet.custom,
            {
              description: "",
              grant_path: path,
              id,
              operation: "revoke",
              target: "feats",
              value: grant.id,
            },
          ],
        };
      const belongs = (key: string) => key.startsWith(`${origin.id}/`);
      return {
        ...sheet,
        custom: sheet.custom.filter(
          (entry) =>
            entry.id !== origin.id &&
            !(
              entry.target === "feats" &&
              entry.operation === "revoke" &&
              belongs(entry.grant_path)
            ),
        ),
        feat_choices: Object.fromEntries(
          Object.entries(sheet.feat_choices).filter(([key]) => !belongs(key)),
        ),
        spent_uses: Object.fromEntries(
          Object.entries(sheet.spent_uses).filter(([key]) => !belongs(key)),
        ),
      };
    });
    setConfirm(false);
  }
  return (
    <>
      <Menu.Root lazyMount positioning={{ placement: "bottom-end" }}>
        <Menu.Trigger asChild>
          <IconButton aria-label={ti("manage", name)} variant="ghost" cursor="pointer" size="2xs">
            <EllipsisIcon />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              {!revoked && (manual || grant.choices.some((a) => a.status !== "inactive")) && (
                <Menu.Item value="edit" cursor="pointer" onSelect={onEdit}>
                  {t(manual ? "edit" : "choices")}
                </Menu.Item>
              )}
              {revoked ? (
                <Menu.Item value="restore" cursor="pointer" onSelect={restore}>
                  {t("restore")}
                </Menu.Item>
              ) : (
                <Menu.Item value={action} cursor="pointer" onSelect={() => setConfirm(true)}>
                  {t(action)}
                </Menu.Item>
              )}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      {confirm && (
        <ConfirmationDialog
          open
          title={name}
          description={t(manual ? "removePrompt" : "revokePrompt")}
          cancelText={t("cancel")}
          confirmText={t(action)}
          onCancel={() => setConfirm(false)}
          onConfirm={remove}
        />
      )}
    </>
  );
}

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  cancel: { en: "Cancel", it: "Annulla" },
  choices: { en: "Edit choices", it: "Modifica scelte" },
  edit: { en: "Edit feat", it: "Modifica talento" },
  manage: { en: "Manage <1>", it: "Gestisci <1>" },
  remove: { en: "Remove", it: "Rimuovi" },
  removePrompt: {
    en: "Remove this feat and its choices?",
    it: "Rimuovere questo talento e le relative scelte?",
  },
  restore: { en: "Restore", it: "Ripristina" },
  revoke: { en: "Revoke", it: "Revoca" },
  revokePrompt: {
    en: "Disable this feat and its effects? You can restore it without losing your choices.",
    it: "Disattivare il talento e i suoi effetti? Potrai ripristinarlo senza perdere le scelte.",
  },
};
