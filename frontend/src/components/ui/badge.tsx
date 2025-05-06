import { Badge as ChakraBadge, Text, useToken } from "@chakra-ui/react";
import { ReactNode } from "react";

interface CustomBadgeProps {
  content: string | ReactNode;
  variant: "pillPrimary" | "pillSecondary" | "circlePrimary" | "circleSecondary";
}

const Badge: React.FC<CustomBadgeProps> = ({ content, variant }) => {
  const isCircle = variant.startsWith("circle");
  const isPrimary = variant.endsWith("Primary");

  const bgColorToken = isPrimary ? "ui.secondary" : "white";
  const textColorToken = isPrimary ? "white" : "ui.secondary";

  const [bgColor, textColor] = useToken("colors", [bgColorToken, textColorToken]);

  return (
    <ChakraBadge
      display="flex"
      alignItems="center"
      justifyContent="center"
      borderRadius={isCircle ? "full" : "11.5px"}
      bg={bgColor}
      color={textColor}
      width={isCircle ? "30px" : "69px"}
      height={isCircle ? "30px" : "23px"}
      px={isCircle ? 0 : "6px"}
      py={isCircle ? 0 : "1px"}
      fontSize="sm"
    >
      {typeof content === "string" ? <Text>{content}</Text> : content}
    </ChakraBadge>
  );
};

export default Badge;
