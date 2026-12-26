import { Span, Text } from "@chakra-ui/react";
import type { ComputedCharacterClass } from "~/models/character-sheets/computed-character-sheet";
import { characterClassStore } from "~/models/resources/character-classes/character-class-store";
import { characterSubclassStore } from "~/models/resources/character-subclasses/character-subclass-store";
import SheetResourceName from "./components/sheet-resource-name";

//------------------------------------------------------------------------------
// Character Classes Props
//------------------------------------------------------------------------------

type CharacterClassesProps = {
  classes: ComputedCharacterClass[];
};

//------------------------------------------------------------------------------
// Character Classes
//------------------------------------------------------------------------------

export default function CharacterClasses({ classes }: CharacterClassesProps) {
  return (
    <Text fontSize="sm" overflowWrap="anywhere">
      {classes.map(({ class_id, level, subclass_id }, index) => (
        <Span key={class_id}>
          {index > 0 && " • "}
          <ClassName id={class_id} /> <Span fontWeight="medium">{level}</Span>
          {subclass_id && (
            <Span color="fg.muted">
              {" ("}
              <SubclassName id={subclass_id} />
              {")"}
            </Span>
          )}
        </Span>
      ))}
    </Text>
  );
}

//------------------------------------------------------------------------------
// Class References
//------------------------------------------------------------------------------

const { useResource: useCharacterClass } = characterClassStore;
const { useResource: useCharacterSubclass } = characterSubclassStore;

//------------------------------------------------------------------------------
// Class Name
//------------------------------------------------------------------------------

function ClassName({ id }: { id: string }) {
  const resource = useCharacterClass(id);
  return <SheetResourceName bold resource={resource} />;
}

//------------------------------------------------------------------------------
// Subclass Name
//------------------------------------------------------------------------------

function SubclassName({ id }: { id: string }) {
  const resource = useCharacterSubclass(id);
  return <SheetResourceName resource={resource} />;
}
