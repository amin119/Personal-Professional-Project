import { Box, Text } from "@chakra-ui/react";
import React from "react";

interface CardProps {
  title: string;
  number?: number;
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green" | "ui.primary";
  children?: React.ReactNode;
  isMobile?: boolean;
}

export const TitleCard: React.FC<CardProps> = ({
  title,
  number,
  color = "ui.secondary",
  children,
  isMobile = false,
  ...rest
}) => {
  return (
    <Box
      w="100%"
      h="auto"
      py={{ base: 1, md: 2 }}
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      {...rest}
    >
      <Box>
        <Text
          fontSize={{ base: "sm", md: "md" }}
          fontWeight="bold"
          color="gray.700"
          mb={1}
          lineHeight="1.2"
        >
          {title}
        </Text>
        <Box
          w={{ base: "20px", md: "24px" }}
          h="3px"
          borderRadius="full"
          bg={color}
        />
      </Box>

      <Box
        minW={{ base: "28px", md: "32px" }}
        h={{ base: "28px", md: "32px" }}
        px={2}
        display="flex"
        alignItems="center"
        justifyContent="center"
        borderRadius="full"
        bg="gray.100"
        border="1px solid"
        borderColor="gray.200"
      >
        <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="medium" color="gray.700">
          {number !== undefined ? number.toString() : "0"}
        </Text>
      </Box>

      {children}
    </Box>
  );
};

export default TitleCard;
