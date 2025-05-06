import { useRouterState } from "@tanstack/react-router";
import { Stack, Text } from "@chakra-ui/react";
import MenuButton from "../ui/MenuButton";

const MenuSection = ({ title, items, expanded }: { title: string; items: any[]; expanded: boolean }) => {
  const route = useRouterState();
   

    return (
      <Stack margin={2} width="100%">
        <Text textAlign={expanded ? "left" : "center"
        } fontSize={"16px"}>{title}</Text>
        {items.map((item) => {
  const isActive = route.location.pathname === item.path;
  return (
            <MenuButton
              key={item.label}
              label={item.label}
              icon={item.icon}
              hoverIcon={item.hoverIcon}
              path={item.path}
              isActive={isActive}
              expanded={expanded}
            />
          );
        })}
      </Stack>
    );
  };
  
  export default MenuSection;
  