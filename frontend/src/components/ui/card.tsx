import React from "react";
import { Card, Stack} from "@chakra-ui/react";
import Badge  from "./badge.tsx";
interface CardBaseProps {
  text: string;
  icon?: React.ReactNode;
  step?: number;
  variant: "primary" | "outline";
}

export const CardBase: React.FC<CardBaseProps> = ({ text, variant }) => {
  return (
    <Stack gap="4" direction="row" wrap="wrap">
      <Card.Root
        width={"237px"}
        height="88px"
        borderRadius="10px"
        backgroundColor={variant === "primary" ? "white" : "ui.secondary"}
        boxShadow="0px 4px 8px rgba(0, 0, 0, 0.1)"
      >
        <Card.Body gap="2" p="3">
          {variant === "primary" ? (

            <Stack align="left">
              <Badge content="Step" variant="pillPrimary" />
              <Card.Title fontSize="sm">
                {text}
              </Card.Title>
            </Stack>
          ) : (
            <Stack >
              <Badge content="Step" variant="pillSecondary" />
              <Card.Title fontSize="sm">{text}</Card.Title>
            </Stack>
          )}
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};
export default CardBase;