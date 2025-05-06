import type { ButtonProps as ChakraButtonProps } from "@chakra-ui/react";
import {
  AbsoluteCenter,
  Button as ChakraButton,
  Spinner,
} from "@chakra-ui/react";
import * as React from "react";

interface ButtonLoadingProps {
  loading?: boolean;
  loadingText?: React.ReactNode;
  highlightSelectedShortText?: boolean;
  isSelected?: boolean;
}

export interface ButtonProps extends ChakraButtonProps, ButtonLoadingProps {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(props, ref) {
    const {
      loading,
      disabled,
      loadingText,
      children,
      highlightSelectedShortText,
      isSelected,
      ...rest
    } = props;

    const childStr =
      typeof children === "string" || typeof children === "number"
        ? String(children)
        : "";

    const isShortText = childStr.length <= 2;
    const applySpecialStyle = highlightSelectedShortText
      ? isSelected && isShortText
      : isShortText;

    return (
      <ChakraButton
        disabled={loading || disabled}
        ref={ref}
        display={applySpecialStyle ? "flex" : undefined}
        width={applySpecialStyle ? "35px" : undefined}
        height={applySpecialStyle ? "35px" : undefined}
        borderRadius={applySpecialStyle ? "100px" : undefined}
        background={applySpecialStyle ? "ui.secondary" : undefined}
        {...rest}
      >
        {loading && !loadingText ? (
          <>
            <AbsoluteCenter display="inline-flex">
              <Spinner size="inherit" color="inherit" />
            </AbsoluteCenter>
            <span style={{ opacity: 0 }}>{children}</span>
          </>
        ) : loading && loadingText ? (
          <>
            <Spinner size="inherit" color="inherit" />
            {loadingText}
          </>
        ) : (
          children
        )}
      </ChakraButton>
    );
  }
);
