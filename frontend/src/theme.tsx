import { createSystem, defaultConfig } from "@chakra-ui/react";
import { buttonRecipe } from "./theme/button.recipe";

export const system = createSystem(defaultConfig, {
  globalCss: {
    html: {
      fontSize: "16px",
      backgroundColor: "ui.bg",
    },
    body: {
      fontSize: "sm",
      margin: 0,
      padding: 0,
      fontFamily: "Inter, sans-serif",
      fontWeight: "normal",
    },
    ".main-link": {
      color: "ui.main",
      fontWeight: "bold",
    },
    h1: {
      fontWeight: "bold",
      fontSize: "4xl",
      lineHeight: "140%",
      color: "ui.primary",
    },
    h2: {
      fontWeight: "bold",
      fontSize: "2xl",
      color: "ui.primary",
    },
    h3: {
      fontWeight: "bold",
      fontSize: "xl",
      color: "ui.primary",
    },
    h4: {
      fontWeight: "bold",
      fontSize: "md",
      color: "ui.primary",
    },
    ".card-root": {
    borderRadius: "10px",
    transition: "all 0.2s ease-in-out",
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
    _hover: {
      transform: "translateY(-4px)",
      boxShadow: "0px 6px 12px rgba(0, 0, 0, 0.15)",
    },}

  },

  theme: {
    tokens: {
      colors: {
        ui: {
          main: { value: "#C9C7FF" },
          mauve: { value: "#C9C7FF" },
          bg: { value: "rgb(179,179,179,0.1)" },
          primary: { value: "#1E1E1E" },
          secondary: { value: "#7DE2C9" },
          orange: { value: "#FFB58F" },
          green: { value: "#C1FF00" },
          grey: { value: "#5E5E5E" },
          star: { value: "#FFBF00" },
          white: { value: "#FFFFFF" },
          white2: { value: "#F5F5F5" },
          grey2: { value: "#49454F" },
        },
      },
      fonts: {
        body: { value: "'Space Grotesk', sans-serif" },
        heading: { value: "'Space Grotesk', sans-serif" },
        menu: { value: "Inter, sans-serif" },
      },
    },
    recipes: {
      button: buttonRecipe,
    },
  },
});
