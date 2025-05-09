import {Flex } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useState } from "react";
import { menuItems, settingsItems } from "../../constants/menuItems";
import MenuSection from "@/components/Common/MenuSection";
import ButtonIcon from "../ui/buttonIcon";

const MotionFlex = motion(Flex);

const Menubar = () => {
  const [expanded, setExpanded] = useState(false);

  return (
      <MotionFlex
        direction="column"
        alignItems="center"
        borderRadius="18px"
        background="white"
                py={2}
        px={4}
        boxShadow="lg"
        marginLeft={6}
        marginY={4}
        h={"95%"}
        position="relative"
        animate={{ width: expanded ? 250 : 120 }}
        transition={{ duration: 0.3 }}
        textStyle="menu"
        >
        <MenuSection title="MENU" items={menuItems} expanded={expanded} />
        <MenuSection title="SETTINGS" items={settingsItems} expanded={expanded} />
        
        <ButtonIcon
  icon={expanded ? "/assets/icons/chevrons-left.svg" : "/assets/icons/chevrons-right.svg"}
  alt="Toggle Sidebar"
  onClick={() => setExpanded((prev) => !prev)}
  bg="ui.secondary"
  hoverBg="ui.secondary"
  size={25}
  radius="18px"/>

      </MotionFlex>

  );
};

export default Menubar;
