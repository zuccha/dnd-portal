import { VStack } from "@chakra-ui/react";
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import z from "zod";
import { useI18nLangContext } from "~/i18n/i18n-lang-context";
import { createLocalStoreSet } from "~/store/set/local-store-set";
import Icon from "~/ui/icon";
import SectionButton, { type SectionButtonProps } from "./section-button";
import SidebarNavigationButton from "./sidebar-navigation-button";

//------------------------------------------------------------------------------
// Sidebar Section
//------------------------------------------------------------------------------

export type SidebarSectionItem = {
  Icon: SectionButtonProps["Icon"];
  label: string;
  modifier?: boolean;
  onClick: () => void;
  selected: boolean;
  value: string;
};

export type SidebarSectionProps = {
  id: string;
  items: SidebarSectionItem[];
  title: string;
};

//------------------------------------------------------------------------------
// Sidebar Section
//------------------------------------------------------------------------------

export default function SidebarSection({ id, items, title }: SidebarSectionProps) {
  const [visible, setVisible] = useVisible(id, false);
  const itemGroups = groupSidebarItems(items);

  return (
    <VStack align="flex-start" gap={0} w="full">
      <SidebarNavigationButton
        active={items.some((item) => item.selected)}
        activeStyle="text"
        label={title}
        labelFontVariant="small-caps"
        onClick={() => setVisible((prev) => !prev)}
        trailing={<Icon Icon={visible ? ChevronUpIcon : ChevronDownIcon} size="sm" />}
      />

      {visible && (
        <VStack gap={0} w="full">
          {itemGroups.map((group) => (
            <SidebarSectionParentItem key={group.item.value} {...group} />
          ))}
        </VStack>
      )}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Sidebar Section Parent Item
//------------------------------------------------------------------------------

type SidebarSectionParentItemProps = SidebarSectionItemGroup;

function SidebarSectionParentItem({ children, item }: SidebarSectionParentItemProps) {
  const [collapsed, setCollapsed] = useChildrenCollapsed(item.value, true);
  const { ti } = useI18nLangContext(i18nContext);
  const hasChildren = children.length > 0;

  return (
    <VStack gap={0} w="full">
      <SectionButton
        Icon={item.Icon}
        active={item.selected}
        collapsed={collapsed}
        indent={item.modifier ? 4 : 0}
        label={item.label}
        onClick={item.onClick}
        onToggleCollapse={hasChildren ? () => setCollapsed((value) => !value) : undefined}
        toggleLabel={
          hasChildren
            ? ti(collapsed ? "expand_children" : "collapse_children", item.label)
            : undefined
        }
      />
      {hasChildren &&
        !collapsed &&
        children.map((child) => (
          <SectionButton
            Icon={child.Icon}
            active={child.selected}
            indent={4}
            key={child.value}
            label={child.label}
            onClick={child.onClick}
          />
        ))}
    </VStack>
  );
}

//------------------------------------------------------------------------------
// Group Sidebar Items
//------------------------------------------------------------------------------

type SidebarSectionItemGroup = {
  children: SidebarSectionItem[];
  item: SidebarSectionItem;
};

function groupSidebarItems(items: SidebarSectionItem[]): SidebarSectionItemGroup[] {
  const groups: SidebarSectionItemGroup[] = [];

  for (const item of items) {
    if (item.modifier && groups.length > 0) groups.at(-1)!.children.push(item);
    else groups.push({ children: [], item });
  }

  return groups;
}

//------------------------------------------------------------------------------
// Use Children Collapsed
//------------------------------------------------------------------------------

const useChildrenCollapsed = createLocalStoreSet(
  "sidebar.resources.children_collapsed",
  true,
  z.boolean().parse,
).use;

//------------------------------------------------------------------------------
// I18n Context
//------------------------------------------------------------------------------

const i18nContext = {
  collapse_children: {
    en: "Hide <1>",
    it: "Nascondi <1>",
  },
  expand_children: {
    en: "Show <1>",
    it: "Mostra <1>",
  },
};

//------------------------------------------------------------------------------
// Use Visible
//------------------------------------------------------------------------------

const useVisible = createLocalStoreSet("sidebar.resources.visible", false, z.boolean().parse).use;
