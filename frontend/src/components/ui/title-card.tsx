import { Box, Text } from "@chakra-ui/react";
import React from "react";

interface CardProps {
  title: string;
  number?: number; // Use lowercase 'number' type
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green"| "ui.primary";
  children?: React.ReactNode;
}

export const TitleCard: React.FC<CardProps> = ({
  title,
  number,
  color = "ui.secondary",
  children,
  ...rest
}) => {
  return (
    <Box
      w="240px"
      h="52px"
      flexShrink={0}
      className="card-root"
      _hover={{
        transform: "translateY(0px)",
        boxShadow: "0px 4px 4px rgba(0, 0, 0, 0.1)",
      }}
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      borderRadius="6px"
      borderTop="8px solid"
      borderTopColor={color}
      px={4}
      {...rest}
    >
      <Text fontSize="md" fontWeight="bold">
        {title}
      </Text>

      <Box
        w="25px"
        h="25px"
        display="flex"
        alignItems="center"
        justifyContent="center"
        borderRadius="7px"
        bg="rgba(217, 217, 217, 1)"
      >
        <Text fontSize="sm">
          {number !== undefined ? number.toString() : ""}
        </Text>
      </Box>

      {children}
    </Box>
  );
};

export default TitleCard;
