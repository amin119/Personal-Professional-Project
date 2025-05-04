import { Box, Image } from "@chakra-ui/react";

interface ButtonIconProps {
  icon: string;
  alt: string;
  onClick?: () => void;
  bg?: string;
  hoverBg?: string;
  size?: number;
    radius?: string;
}

const ButtonIcon = ({
  icon,
  alt,
  onClick,
  hoverBg = "white",
  bg="white2",
  radius="50%",
  size = 25,
}: ButtonIconProps) => {
  return (
    <Box
      as="button"
      aria-label={alt}
      bg={bg}
      borderRadius={radius}
      p={2}
      cursor="pointer"
      _hover={{ bg: hoverBg }}
      _focus={{ outline: "none" }}
      onClick={onClick}
    >
      <Image src={icon} alt={alt} boxSize={`${size}px`} />
    </Box>
  );
};

export default ButtonIcon;
