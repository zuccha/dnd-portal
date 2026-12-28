import { CloseButton, Dialog, Portal, Text, VStack } from "@chakra-ui/react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import type { Source } from "~/models/catalogue/source";
import Button from "~/ui/button";
import i18nContext from "./sources-i18n";
import type { SourceBatch } from "./source-batch-import";
import type { ReactNode } from "react";

//------------------------------------------------------------------------------
// Source Import Dialog Props
//------------------------------------------------------------------------------

type SourceImportDialogProps = {
  batch?: SourceBatch;
  busy: boolean;
  dependencies?: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  open: boolean;
  source?: Source;
};

//------------------------------------------------------------------------------
// Source Import Dialog
//------------------------------------------------------------------------------

export default function SourceImportDialog({
  batch,
  busy,
  dependencies,
  onCancel,
  onConfirm,
  open,
  source,
}: SourceImportDialogProps) {
  const { lang, t, ti } = useI18nLangContext(i18nContext);
  const sourceName = source ? source.name[lang] || source.code : "";

  return (
    <Dialog.Root
      onOpenChange={({ open: nextOpen }) => {
        if (!nextOpen && !busy) onCancel();
      }}
      open={open}
      size={dependencies || batch ? "lg" : "sm"}
      scrollBehavior="inside"
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            {batch ? (
              <>
                <Dialog.Header>
                  <Dialog.Title>{t("import")}</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <VStack align="stretch" gap={3}>
                    <Text>{ti("import.count", String(batch.bundles.length))}</Text>
                    {(["overwrite", "missing", "invalid", "duplicates"] as const).map(
                      (key) =>
                        batch[key].length > 0 && (
                          <VStack key={key} align="stretch" gap={1}>
                            <Text fontWeight="semibold">{t(`import.batch.${key}`)}</Text>
                            <Text fontSize="sm">{batch[key].join(", ")}</Text>
                          </VStack>
                        ),
                    )}
                    {batch.overwrite.length > 0 && (
                      <Text color="fg.warning">{t("import.overwrite.warning")}</Text>
                    )}
                  </VStack>
                </Dialog.Body>
                <Dialog.Footer>
                  <Button disabled={busy} onClick={onCancel} variant="outline">
                    {t("cancel")}
                  </Button>
                  <Button disabled={busy || !batch.bundles.length} onClick={onConfirm}>
                    {t("import")}
                  </Button>
                </Dialog.Footer>
              </>
            ) : (
              (dependencies ?? (
                <>
                  <Dialog.Header>
                    <Dialog.Title>{t("import.overwrite.title")}</Dialog.Title>
                  </Dialog.Header>

                  <Dialog.Body>
                    <VStack align="flex-start" gap={3}>
                      <Text>{sourceName}</Text>
                      <Text color="fg.muted" fontSize="sm">
                        {t("import.overwrite.description")}
                      </Text>
                      <Text color="fg.warning" fontSize="sm" fontWeight="semibold">
                        {t("import.overwrite.warning")}
                      </Text>
                    </VStack>
                  </Dialog.Body>

                  <Dialog.Footer>
                    <Button disabled={busy} onClick={onCancel} variant="outline">
                      {t("cancel")}
                    </Button>
                    <Button colorPalette="red" disabled={busy} onClick={onConfirm}>
                      {t("import.overwrite.confirm")}
                    </Button>
                  </Dialog.Footer>
                </>
              ))
            )}

            <Dialog.CloseTrigger asChild>
              <CloseButton position="absolute" right={2} top={2} />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
