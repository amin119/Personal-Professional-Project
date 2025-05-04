import React, { useState } from "react";
import {
  Box,
  Flex,
  Button,
  Text,
  Image,
  useDisclosure,
  Theme,
} from "@chakra-ui/react";
import { createFileRoute } from "@tanstack/react-router";
import LoginForm from "@/components/auth/LoginForm";
import SignUpForm from "@/components/auth/SignUpForm";

export const Route = createFileRoute("/auth")({
  component: AuthLayout,
});

function AuthLayout() {
  const [isSignUp, setIsSignUp] = useState(false);

  return (
    <Flex h="100vh" align="center" justify="center" bg="#F3F3F3">
      <Flex
        w={{ base: "100%", md: "900px" }}
        h={{ base: "100%", md: "600px" }}
        bg="#FFF"
        borderRadius="50px"
        boxShadow="0px 0px 30px 0px rgba(0, 0, 0, 0.25)"
        position="relative"
        overflow="hidden"
      >
        {/* Sliding Forms Container */}
        <Flex
          w="200%" // Double width to hold both forms
          h="100%"
          transition="transform 0.6s ease"
          transform={isSignUp ? "translateX(-50%)" : "translateX(0)"}
        >
          <Box w="50%" p={4}>
            <LoginForm />
          </Box>
          <Box w="50%" p={4}>
            <SignUpForm />
          </Box>
        </Flex>

        {/* Right Side (Panel) */}
        <Flex
          w="50%"
          bg="#C9C7FF"
          align="center"
          justify="center"
          direction="column"
          px={8}
          color="white"
          textAlign="center"
          position="absolute"
          right="0"
          top="0"
          bottom="0"
          zIndex="1"
        >
          <Text fontSize="4xl" fontWeight="bold" color="#1E1E1E">
            Human Innovations
          </Text>
          <br />
          <Image src="/assets/images/rect.png" />
          <Text fontSize="md" mb={6}>
            {isSignUp
              ? "Welcome back! Sign in to get things rolling and make the most of your day."
              : "Welcome! Enter your personal information and start the journey with us."}
          </Text>
          <Button
            variant="outlineWhite"
            onClick={() => setIsSignUp(!isSignUp)}
          >
            {isSignUp ? "Log In" : "Sign Up"}
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
