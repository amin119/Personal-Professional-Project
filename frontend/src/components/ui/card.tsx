import { Card, Stack, Text } from "@chakra-ui/react";
import Badge from "./badge.tsx";

interface CardBaseProps {
  text: string;
  bottomText?: string;
  bottomNumber?: string;
  icon?: React.ReactNode;
  step?: number;
  variant: "primary" | "outline";
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green";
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
  step,
  color = "ui.secondary",
}) => {
  const textColor = isPrimary(variant) ? "black" : "white";
  return icon ? (
    <Stack gap="4" direction="column" wrap="wrap">
      <Card.Root
        width="237px"
        height="145px"
        borderRadius="10px"
        backgroundColor={isPrimary(variant) ? "white" : color}
        boxShadow="0px 4px 8px rgba(0, 0, 0, 0.1)"
      >
        <Card.Body p={4}>
          <Stack direction="column">
            <Badge
              content={icon}
              variant={isPrimary(variant) ? "circlePrimary" : "circleSecondary"}
              color={color}
            />
            {bottomText ? (
              <>
                <Card.Title paddingTop={2} fontWeight="normal" color={textColor}>
                  {text}
                </Card.Title>
                <Card.Footer
                  flexDirection="row"
                  justifyContent="space-between"
                  alignItems="center"
                  p={0.5}
                  marginTop={2}
                >
                  <Text fontWeight="bold" color={textColor}>
                    {bottomText}
                  </Text>
                  <Text fontWeight="bold" color={color}>
                    {bottomNumber}
                  </Text>
                </Card.Footer>
              </>
            ) : (
              <Card.Title fontSize="md" fontWeight="bold" color={textColor}>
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
  content={
    <Text as="span" display="flex" alignItems="center" gap={1}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="5"
        height="5"
        viewBox="0 0 5 5"
        fill="none"
      >
        <circle cx="2.5" cy="2.5" r="2.5" fill={color} />
      </svg>
      Step {step}
    </Text>
  }
  variant={isPrimary(variant) ? "pillPrimary" : "pillSecondary"}
  color={color}
/>

            <Card.Title fontSize="sm" fontWeight="bold" color={textColor}>
              {text}
            </Card.Title>
          </Stack>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default CardBase;
