import { Box, Image } from "@chakra-ui/react";
import { ReactNode, isValidElement } from "react";

interface ButtonIconProps {
  icon: ReactNode;
  alt?: string;
  onClick?: () => void;
  bg?: string;
  hoverBg?: string;
  size?: number;
  radius?: string;
  variant?: string;
}

const ButtonIcon = ({
  icon,
  alt = "",
  onClick,
  hoverBg = "white",
  bg = "white2",
  radius = "50%",
  size = 25,
  variant = "standard"
}: ButtonIconProps) => {
  const content = isValidElement(icon) ? (
    icon
  ) : (
    <Image src={icon as string} alt={alt} boxSize={`${size}px`} />
  );
  const commonProps = {
    cursor: "pointer",
    _hover: { bg: variant === "standard" ? "gray.100" : hoverBg },
    _focus: { outline: "none" },
    onClick,
    "aria-label": alt,
    transition: "background-color 0.2s",
  };
  return variant === "standard" ? (
    <Box
      {...commonProps}
      bg={bg}
      borderRadius={radius}
      p={1.5}
      display="flex"
      alignItems="center"
      justifyContent="center"
      minW="32px"
      minH="32px"
    >
      {content}
    </Box>
  ) : (
    <Box
      {...commonProps}
      display="flex"
      width="85px"
      height="40px"
      padding="12px"
      justifyContent="center"
      alignItems="center"
      borderRadius="14px"
      backgroundColor="rgba(217, 217, 217, 0.30)"
    >
      {content}
    </Box>
  );
};

export default ButtonIcon;
