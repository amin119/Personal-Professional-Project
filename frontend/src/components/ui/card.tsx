import { Card, Stack } from "@chakra-ui/react";
import Badge from "./badge.tsx";
import { Text } from "@chakra-ui/react";

interface CardBaseProps {
  text: string;
  bottomText?: string;
  bottomNumber?: string;
  icon?: React.ReactNode;
  step?: number;
  variant: "primary" | "outline";
  color?:"ui.secondary" |"ui.main" | "ui.orange" | "ui.green" ;
}

const isPrimary = (variant: string) => {
  return variant === "primary";
};

export const CardBase: React.FC<CardBaseProps> = ({
  text,
  icon,
  variant,
  bottomNumber,
  bottomText,
  step ,
  color = "ui.secondary"
}) => {
  return icon ? (
    <Stack gap="4" direction="column" wrap="wrap">
      <Card.Root
        width="237px"
        height="140px"
        borderRadius="10px"
        backgroundColor={isPrimary(variant) ? "white" : color}
        boxShadow="0px 4px 8px rgba(0, 0, 0, 0.1)"
      >
        <Card.Body p={4}>
          <Stack direction="column">
            <Badge
              content={icon}
              variant={isPrimary(variant) ? "circlePrimary" : "circleSecondary"}
              color = {color}
            />
            {bottomText ? (
              <>
                <Card.Title fontWeight="normal"  paddingTop={4}>
                  {text}
                </Card.Title>
                <Card.Footer flexDirection="row" justifyContent="space-between" alignItems="center" p={0.5} >
  <Text fontWeight="bold">
    {bottomText}
  </Text>
  <Text fontWeight="bold" color={color}>
    {bottomNumber}
  </Text>
</Card.Footer>
              </>
            ) : (
              <Card.Title fontSize="md" fontWeight="bold">
                {text}
              </Card.Title>
            )}
          </Stack>
        </Card.Body>
      </Card.Root>
    </Stack>
  ) : (
    <Stack direction="column" wrap="wrap">
      <Card.Root
        width="237px"
        height="88px"
        borderRadius="10px"
        backgroundColor={isPrimary(variant) ? "white" : color}
        boxShadow="0px 4px 8px rgba(0, 0, 0, 0.1)"
      >
        <Card.Body padding={4}>
          <Stack direction="column" align="flex-start">
          <Badge
  content={`Step ${step}`}
  variant={isPrimary(variant) ? "pillPrimary" : "pillSecondary"}
  color={color}
/>
            <Card.Title fontSize="sm" fontWeight="normal">{text}</Card.Title>
          </Stack>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default CardBase;
