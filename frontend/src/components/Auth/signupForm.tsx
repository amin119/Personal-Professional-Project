import { Box, Container, Flex, Image, Input, Text } from "@chakra-ui/react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { FiLock, FiUser } from "react-icons/fi";
import type { UserRegister } from "../../client";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { InputGroup } from "../ui/input-group";
import { PasswordInput } from "../ui/password-input";
import useAuth from "../../hooks/useAuth";
import { confirmPasswordRules, emailPattern, passwordRules } from "../../utils";
import Logo from "/assets/images/favicon.svg";
import React from "react";
interface UserRegisterForm extends UserRegister {
  confirm_password: string;
}

export default function SignUpForm({ switchToLogin }: { switchToLogin: () => void }) {
  const { signUpMutation } = useAuth();
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null); // State for success message
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<UserRegisterForm>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      email: "",
      full_name: "",
      password: "",
      confirm_password: "",
    },
  });

  const onSubmit: SubmitHandler<UserRegisterForm> = (data) => {
    signUpMutation.mutate(data, {
      onSuccess: () => {
        setSuccessMessage("Successfully signed up! Redirecting to login...");

     
        setTimeout(() => {
          setSuccessMessage(null);
          switchToLogin();
        }, 2000); 
      },
    });
  };

  return (
    <Flex minH="100vh" direction="column" pt={12} align="center">
      <Container
        as="form"
        onSubmit={handleSubmit(onSubmit)}
        maxW="sm"
        w="full"
        centerContent
        gap={4}
      >
        <Flex position="relative" justify="center" align="center" mb={4} gap={4}>
          <Box position="absolute" top="-10px" right="-40px" w="26.11px" h="22.27px">
            <Image src={Logo} alt="logo" />
          </Box>
          <Text
            fontSize="50px"
            fontFamily="'Space Grotesk', sans-serif"
            fontWeight="700"
            color="#1E1E1E"
            textAlign="center"
          >
            Sign Up
          </Text>
        </Flex>

        {/* Display Success Message */}
        {successMessage && (
          <Text color="green.500" fontSize="lg" textAlign="center" mb={4}>
            {successMessage}
          </Text>
        )}

        <Field invalid={!!errors.full_name} errorText={errors.full_name?.message}>
          <InputGroup w="100%" startElement={<FiUser />}>
            <Input
              id="full_name"
              minLength={3}
              {...register("full_name", {
                required: "Full Name is required",
              })}
              placeholder="Full Name"
              type="text"
            />
          </InputGroup>
        </Field>

        <Field invalid={!!errors.email} errorText={errors.email?.message}>
          <InputGroup w="100%" startElement={<FiUser />}>
            <Input
              id="email"
              {...register("email", {
                required: "Email is required",
                pattern: emailPattern,
              })}
              placeholder="Email"
              type="email"
            />
          </InputGroup>
        </Field>

        <PasswordInput
          type="password"
          startElement={<FiLock />}
          {...register("password", passwordRules())}
          placeholder="Password"
          errors={errors}
        />

        <PasswordInput
          type="password"
          startElement={<FiLock />}
          {...register("confirm_password", confirmPasswordRules(getValues))}
          placeholder="Confirm Password"
          errors={errors}
        />

        <Flex alignItems="center" justify="center">
          <Button
            mt={4}
            variant="solid"
            type="submit"
            loading={isSubmitting}
            bg="main"
          >
            Sign Up
          </Button>
        </Flex>

        <Text mt={4} textAlign="center">
          Already have an account?{" "}
          <Box
            as="span"
            role="button"
            tabIndex={0}
            onClick={switchToLogin}
            className="main-link"
            _hover={{ textDecoration: "underline", cursor: "pointer" }}
          >
            Log In
          </Box>
        </Text>
      </Container>
    </Flex>
  );
}
