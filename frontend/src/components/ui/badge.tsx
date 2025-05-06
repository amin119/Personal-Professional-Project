import { Badge as ChakraBadge, Text, Flex, useToken } from "@chakra-ui/react";
import { ReactNode, isValidElement, cloneElement } from "react";

interface CustomBadgeProps {
  content: string | ReactNode;
  variant: "pillPrimary" | "pillSecondary" | "circlePrimary" | "circleSecondary";
  color:"ui.secondary" |"ui.main" | "ui.orange" | "ui.green" ;

}

const Badge: React.FC<CustomBadgeProps> = ({ content, variant,color }) => {
  const isCircle = variant.startsWith("circle");
  const isPrimary = variant.endsWith("Primary");

  const [secondaryColor, textColor] = useToken("colors", [
    color , color
  ]);

  const bgColor = isPrimary ? `${secondaryColor}33` : "ui.white";

  const styledContent = isValidElement(content) && typeof content.type !== "string"
    ? cloneElement(content, {
        ...(content.props || {}),
        style: { ...(content.props?.style || {}), fill: secondaryColor },
      })
    : content;

  return (
    <ChakraBadge
      display="flex"
      flexDirection="row"
      alignItems="center"
      justifyContent="center"
      borderRadius={isCircle ? "full" : "11.5px"}
      backgroundColor={bgColor}
      color={textColor}
      width={isCircle ? "30px" : "69px"}
      height={isCircle ? "30px" : "23px"}
      px={isCircle ? 0 : "6px"}
      py={isCircle ? 0 : "1px"}
      fontSize="sm"
    >
      {typeof content === "string" ? (
        <Flex direction="row" align="center" gap="5px">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="5"
            height="5"
            viewBox="0 0 5 5"
            fill="none"
          >
            <circle cx="2.5" cy="2.5" r="2.5" fill={color} />
          </svg>
          <Text>{content}</Text>
        </Flex>
      ) : (
        styledContent
      )}
    </ChakraBadge>
  );
};

export default Badge;
