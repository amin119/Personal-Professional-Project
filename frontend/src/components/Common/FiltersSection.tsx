import { IoFilterSharp } from "react-icons/io5";
import { IoClose } from "react-icons/io5";
import { useCheckboxGroup, Box, Text,  HStack } from "@chakra-ui/react";
import CustomButton from "../ui/button-with-icon";
import {
  MenuRoot,
  MenuTrigger,
  MenuContent,
  MenuItemGroup,
  MenuCheckboxItem,
} from "../ui/menu";

"use client";
//TODO : Filters logic to implement

interface FilterItem {
  title: string;
  value: string;
}

interface FiltersSectionProps {
  items: FilterItem[];
}

export default function FiltersSection({ items }: FiltersSectionProps) {
  const group = useCheckboxGroup({ defaultValue: ["All Candidates"] });

  return (
    <Box display={"flex"} justifyContent={"center"} alignItems={"center"} gap={2} fontFamily={"menu"}>
      <HStack>
        {group.value.map((value) => {
          const item = items.find((i) => i.value === value);
          if (!item) return null;
          return (
            <CustomButton
              fontFamily={"menu"}
              fontWeight={"normal"}
              key={value}
              size="sm"
              variant="outline"
              color={"ui.grey2"}
              onClick={() => group.toggleValue(value)}
            >
            <Box display={"flex"} justifyContent={"center"} alignItems={"center"} gap={2}>

              {item.title}
            <IoClose/>
            </Box>
            </CustomButton>
          );
        })}
      </HStack>

      <MenuRoot>
        <MenuTrigger asChild>
          <CustomButton variant={"outline"} size="sm" bg={"white"} color={"gray.500"}>
            <Box display={"flex"} justifyContent={"center"} alignItems={"center"} gap={2}>
              <IoFilterSharp />
              <Text                color={"ui.grey2"}
              >Filters</Text>
            </Box>
          </CustomButton>
        </MenuTrigger>

        <MenuContent>
          <MenuItemGroup title="Filters" fontFamily={"menu"}>
            {items.map(({ title, value }) => (
              <MenuCheckboxItem
                key={value}
                value={value}
                checked={group.isChecked(value)}
                onCheckedChange={() => group.toggleValue(value)}
              >
                {title}
              </MenuCheckboxItem>
            ))}
          </MenuItemGroup>
        </MenuContent>
      </MenuRoot>
    </Box>
  );
}
