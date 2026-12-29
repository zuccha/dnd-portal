import { Dialog, Portal } from "@chakra-ui/react";
import { useState } from "react";
import ResourceLinkSearchDialog from "~/app/body/resource-modules/resource-link-search-dialog";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { useActiveSourceReferenceResources } from "~/models/catalogue/catalogue";
import { serializeResourceLink } from "~/models/resources/resource-link";
import Button from "~/ui/button";
import RichTextTextareaField from "~/ui/rich-text-textarea-field";

//------------------------------------------------------------------------------
// Personal Text Editor Props
//------------------------------------------------------------------------------

type PersonalTextEditorProps = {
  onClose: () => void;
  onSave: (text: string) => void;
  title: string;
  value: string;
};

//------------------------------------------------------------------------------
// Personal Text Editor
//------------------------------------------------------------------------------

export default function PersonalTextEditor({
  onClose,
  onSave,
  title,
  value,
}: PersonalTextEditorProps) {
  const { t } = useI18nLangContext(labels);
  const resources = useActiveSourceReferenceResources();
  const [text, setText] = useState(value);
  const [link, setLink] = useState<{ fallback: string; insert: (text: string) => void }>();
  return (
    <Dialog.Root
      open
      placement="center"
      size="xl"
      scrollBehavior="inside"
      initialFocusEl={() => document.getElementById("personal-text")}
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <RichTextTextareaField
                id="personal-text"
                aria-label={title}
                label={null}
                placeholder={title}
                value={text}
                onValueChange={setText}
                rows={10}
                size="sm"
                allowMetricImperial={false}
                onLinkRequest={(insert, fallback) => setLink({ fallback, insert })}
              />
              {link && (
                <ResourceLinkSearchDialog
                  open
                  resources={resources}
                  initialQuery={link.fallback}
                  onOpenChange={(open) => {
                    if (!open) setLink(undefined);
                  }}
                  onSelect={(resource) =>
                    link.insert(serializeResourceLink(resource, link.fallback))
                  }
                />
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Button
                disabled={text === value}
                onClick={() => {
                  onSave(text);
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
// Translations
//------------------------------------------------------------------------------

const labels = {
  cancel: { en: "Cancel", it: "Annulla" },
  save: { en: "Save", it: "Salva" },
};
