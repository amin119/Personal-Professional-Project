import { defineRecipe } from "@chakra-ui/react";

export const buttonRecipe = defineRecipe({
  base: {
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "body",
    fontSize: "16px",
  },
  variants: {
    variant: {
      ghost: {
        bg: "transparent",
        _hover: {
          bg: "gray.100",
        },
      },
      solidPurple: {
        borderRadius: "8px",
        height: "48px",
        width: "206px",
        boxShadow: "inset 0px 4px 4px rgba(0, 0, 0, 0.16)",
        bg: "rgba(201, 199, 255)",
        color: "#F3F8FF",
        _hover: {
          bg: "rgba(181, 179, 255)",
          boxShadow: "inset 0px 6px 6px rgba(0, 0, 0, 0.2)",
        },
      },
      outlineWhite: {
        borderRadius: "8px",
        height: "48px",
        width: "206px",
        bg: "rgba(201, 199, 255)",
        color: "#F3F8FF",
        border: "1px solid white",
        boxShadow: "inset 0px 4px 4px rgba(0, 0, 0, 0.08)",
        _hover: {
          bg: "rgba(181, 179, 255)",
          borderColor: "gray.200",
          boxShadow: "inset 0px 6px 6px rgba(0, 0, 0, 0.2)",
        },
      },
    },
  },
});
