import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { useState } from "react";
import { useRouter } from "@tanstack/react-router";

interface ButtonProps {
  label: string;
  icon: string;
  hoverIcon?: string;
  path: string;
  isActive: boolean;
  expanded: boolean;
}

const MenuButton = ({ label, icon, hoverIcon, path, isActive, expanded }: ButtonProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const isActiveOrHovered = isActive || isHovered;
  const router = useRouter();

  return (
    <Flex
      align="center"
      w="100%"
      p={2}
      borderRadius="md"
      bg={isActiveOrHovered ? "ui.secondary" : "transparent"}
      color={isActiveOrHovered ? "white" : "black"}
      cursor="pointer"
      justifyContent={expanded ? "flex-start" : "center"}
      gap={expanded ? 2: 0}
      role="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => router.navigate({ to: path })}
      transition="0.2s"
    >
      <Box as="button" aria-label={label} bg="transparent" borderRadius="5px"
              p={1}
              display="flex"
              alignItems="center"
              justifyContent="center"
      >
        <Image
          src={isActiveOrHovered && hoverIcon ? hoverIcon : icon}
          alt={label}
          transition="0.2s ease"
        />
      </Box>
      {expanded && <Text fontFamily={"menu"}>{label}</Text>}
    </Flex>
  );
};

export default MenuButton;
