import { createSystem, defaultConfig } from "@chakra-ui/react"
import { buttonRecipe } from "./theme/button.recipe"

export const system = createSystem(defaultConfig, {
  globalCss: {
    html: {
      fontSize: "16px",
    },
    body: {
      fontSize: "0.875rem",
      margin: 0,
      padding: 0,
      fontFamily: "Inter, sans-serif",
    },
    ".main-link": {
      color: "ui.main",
      fontWeight: "bold",
    },
    h1: {
      fontWeight: "600",
      fontSize: "4xl",
      lineHeight: "140%",
      color: "ui.primary",
},
h2:{
  fontWeight: "400",
  fontSize: "3xl",
  color: "ui.primary",
}
  },
  theme: {

    tokens: {
      colors: {
        ui: {
          main: { value: "#C9C7FF" },
          mauve: { value: "#C9C7FF;" },
          primary:{value:"#1E1E1E"},
          secondary: { value: "#7DE2C9" },
          orange: { value: "#FFB58F" },
          green: { value: "#C1FF00" },
          grey:{value: "#5E5E5E"},
          star:{value:"#FFBF00"},
          white:{value:"#FFFFFF"},
          white2:{value:"#F5F5F5"},
          grey2:{value:"#49454F"},
        },
      },
      fonts: {
        body: { value: "'Space Grotesk', sans-serif" },
        heading: { value: "'Space Grotesk', sans-serif" },
        menu : { value: "Inter, sans-serif"},
      },
    },
    recipes: {
      button: buttonRecipe,
    },
    
  }
})