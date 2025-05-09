import { Button, HStack } from "@chakra-ui/react";
import React from "react";

import { ButtonProps } from "@chakra-ui/react";

interface CustomButtonProps extends ButtonProps {
  children: React.ReactNode;
}

const CustomButton: React.FC<CustomButtonProps> = ({ children, ...props }) => {
  return (
    <HStack>
      <Button
        padding={"6px"}
        px={"12px"}
        display="flex"
        width={"auto"}
        h={"auto"}
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        borderRadius={"4px"}
        variant={"outline"}
        boxShadow={"0px 0px 0px 0px"}
        bg={"white"}
        {...props}
      >
        {children}
      </Button>
    </HStack>
  );
};

export default CustomButton;
