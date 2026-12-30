import { Box, Dialog, Flex, Grid, Portal, Spacer, Text, chakra } from "@chakra-ui/react";
import { useState, type ReactNode } from "react";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import Button from "~/ui/button";
import WizardResourceInfo, { type WizardResourceInfoProps } from "./wizard-resource-info";

//------------------------------------------------------------------------------
// Character Sheet Wizard Props
//------------------------------------------------------------------------------

type CharacterSheetWizardProps = {
  firstIncomplete?: boolean;
  onClose: () => void;
  onSave: () => void;
  steps: [WizardStep, ...WizardStep[]];
};

//------------------------------------------------------------------------------
// Character Sheet Wizard
//------------------------------------------------------------------------------

export default function CharacterSheetWizard({
  firstIncomplete,
  onClose,
  onSave,
  steps: pages,
}: CharacterSheetWizardProps) {
  const { t, ti } = useI18nLangContext(labels);
  const [stepId, setStepId] = useState<string | undefined>(() =>
    firstIncomplete ? pages.find((p) => !p.valid)?.id : undefined,
  );
  const index = Math.max(
    0,
    pages.findIndex((page) => page.id === stepId),
  );
  const page = pages[index]!;
  const previous = pages[index - 1];
  const next = pages[index + 1];
  const canContinue = next ? page.valid : pages.every((step) => step.valid);
  function advance() {
    if (!canContinue) return;
    if (next) {
      setStepId(next.id);
      return;
    }
    onSave();
    onClose();
  }
  return (
    <Dialog.Root
      open
      size="full"
      placement="center"
      scrollBehavior="inside"
      onOpenChange={({ open }) => {
        if (!open) onClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content h="100dvh" maxH="100dvh" overflow="hidden">
            <Dialog.Header
              borderBottomWidth="thin"
              alignItems="center"
              justifyContent="space-between"
            >
              <Dialog.Title aria-live="polite">{page.title}</Dialog.Title>
              {pages.length > 1 && (
                <Text color="fg.muted" fontSize="sm" whiteSpace="nowrap">
                  {ti("progress", String(index + 1), String(pages.length))}
                </Text>
              )}
            </Dialog.Header>
            <Dialog.Body
              p={0}
              minH={0}
              flex="1"
              display="flex"
              flexDirection={{ base: "column", md: "row" }}
              overflow="hidden"
            >
              <Flex
                as="nav"
                aria-label={t("steps")}
                direction={{ base: "row", md: "column" }}
                gap={2}
                p={3}
                bg="bg.subtle"
                w={{ base: "full", md: 80 }}
                flexShrink={0}
                overflow="auto"
                borderEndWidth={{ md: "thin" }}
                borderBottomWidth={{ base: "thin", md: 0 }}
              >
                {pages.map((step, i) => {
                  const current = i === index;
                  const disabled = i > index && pages.slice(index, i).some((p) => !p.valid);
                  return (
                    <chakra.button
                      key={step.id}
                      type="button"
                      aria-current={current ? "step" : undefined}
                      disabled={disabled}
                      onClick={() => setStepId(step.id)}
                      display="flex"
                      alignItems="center"
                      gap={3}
                      textAlign="start"
                      p={3}
                      rounded="sm"
                      bg={current ? "bg.emphasized" : undefined}
                      cursor="pointer"
                      _hover={{ bg: "bg.emphasized" }}
                      _disabled={{ cursor: "not-allowed", opacity: 0.65 }}
                      flexShrink={0}
                      maxW="full"
                    >
                      <Flex
                        as="span"
                        boxSize={7}
                        flexShrink={0}
                        align="center"
                        justify="center"
                        rounded="full"
                        bg={current ? "fg" : "bg"}
                        color={current ? "bg" : "fg"}
                        borderWidth="thin"
                        fontSize="sm"
                      >
                        {i + 1}
                      </Flex>
                      <Box as="span" minW={0}>
                        <Text as="span" display="block" fontSize="sm" fontWeight="semibold">
                          {step.title}
                        </Text>
                        <Text as="span" fontSize="xs" color="fg.muted">
                          {t(step.valid ? "complete" : "pending")}
                        </Text>
                      </Box>
                    </chakra.button>
                  );
                })}
              </Flex>
              <Box key={page.id} flex="1" minW={0} minH={0} overflowY="auto">
                <Grid
                  h={{ lg: "full" }}
                  templateRows={{ lg: "minmax(0, 1fr)" }}
                  templateColumns={{ base: "minmax(0, 1fr)", lg: "repeat(2, minmax(0, 1fr))" }}
                >
                  <Box minW={0} overflowY={{ lg: "auto" }} p={{ base: 4, md: 8 }}>
                    {page.content}
                  </Box>
                  <Box
                    minW={0}
                    overflowY={{ lg: "auto" }}
                    p={{ base: 4, md: 8 }}
                    borderStartWidth={{ lg: "thin" }}
                    borderTopWidth={{ base: "thin", lg: 0 }}
                  >
                    {page.resource ? (
                      <WizardResourceInfo {...page.resource} />
                    ) : (
                      <Flex align="center" justify="center" h="full" color="fg.muted">
                        {page.emptyLabel}
                      </Flex>
                    )}
                  </Box>
                </Grid>
              </Box>
            </Dialog.Body>
            <Dialog.Footer borderTopWidth="thin" flexWrap="wrap">
              <Button variant="ghost" onClick={onClose}>
                {t("cancel")}
              </Button>
              <Spacer />
              {previous && (
                <Button variant="outline" onClick={() => setStepId(previous.id)}>
                  {t("back")}
                </Button>
              )}
              <Button disabled={!canContinue} onClick={advance}>
                {t(next ? "next" : "save")}
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}

//------------------------------------------------------------------------------
// Wizard Step
//------------------------------------------------------------------------------

export type WizardStep = {
  content: ReactNode;
  emptyLabel?: string;
  id: string;
  resource?: WizardResourceInfoProps;
  title: ReactNode;
  valid: boolean;
};

//------------------------------------------------------------------------------
// Translations
//------------------------------------------------------------------------------

const labels = {
  back: { en: "Back", it: "Indietro" },
  cancel: { en: "Cancel", it: "Annulla" },
  complete: { en: "Complete", it: "Completato" },
  next: { en: "Next", it: "Avanti" },
  pending: { en: "Incomplete", it: "Da completare" },
  progress: { en: "<1> of <2>", it: "<1> di <2>" },
  save: { en: "Save", it: "Salva" },
  steps: { en: "Steps", it: "Passaggi" },
};
