import {Flex } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useState } from "react";
import { menuItems, settingsItems } from "../../constants/menuItems";
import MenuSection from "@/components/Common/MenuSection";
import ButtonIcon from "../ui/buttonIcon";

const MotionFlex = motion(Flex);

const Menubar = () => {
  const [expanded, setExpanded] = useState(false);

  const menuStyles = {
    fontFamily: "Inter, sans-serif",
    fontWeight: "400",
    fontSize: "16px",
    color: "#000",
    lineHeight: "140%",
  };

  return (
      <MotionFlex
        direction="column"
        alignItems="center"
        borderRadius="18px"
        background="white"
        py={2}
        px={4}
        boxShadow="lg"
        marginX={4}
        marginY={2}
        position="relative"
        animate={{ width: expanded ? 250 : 120 }}
        transition={{ duration: 0.3 }}
        style={menuStyles}
      >
        <MenuSection title="MENU" items={menuItems} expanded={expanded} />
        <MenuSection title="SETTINGS" items={settingsItems} expanded={expanded} />
        
        <ButtonIcon
  icon={expanded ? "/assets/icons/chevrons-left.svg" : "/assets/icons/chevrons-right.svg"}
  alt="Toggle Sidebar"
  onClick={() => setExpanded((prev) => !prev)}
  bg="turquoise"
  hoverBg="turquoise"
  size={25}
  radius="18px"
/>

      </MotionFlex>

  );
};

export default Menubar;
