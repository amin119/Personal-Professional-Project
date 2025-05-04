import React from "react";

import { Box, Container, Flex, Image, Input, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "@tanstack/react-router";
import { useForm, type SubmitHandler } from "react-hook-form";
import { FiLock, FiUser } from "react-icons/fi";

import type { UserRegister } from "../../client";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { InputGroup } from "../ui/input-group";
import { PasswordInput } from "../ui/password-input";
import useAuth from "../../hooks/useAuth";
import { confirmPasswordRules, emailPattern, passwordRules } from "../../utils";
import Logo from "/assets/images/favicon.svg"


interface UserRegisterForm extends UserRegister {
  confirm_password: string;
}

function SignUpForm() {
  const { signUpMutation } = useAuth();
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
    signUpMutation.mutate(data);
  };

  return (
    <>
            <Flex minH="100vh" direction="column" pt={12} align="center">
      <Container
        as="form"
        onSubmit={handleSubmit(onSubmit)}
        maxW="sm"
        w="full"
        centerContent
        gap={4}
      >
        <br />
        <br />
     <Flex position="relative" justify="center" align="center" mb={4} gap={4}>
          {/* Logo near Sign In */}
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
    <Flex position="relative" justify="center" align="center" mb={4} w={"100%"}>
    <Box as="form" onSubmit={handleSubmit(onSubmit)} w="100%" maxW="md"gap={4}>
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
<br />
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
<br />
      <PasswordInput
        type="password"
        startElement={<FiLock />}
        {...register("password", passwordRules())}
        placeholder="Password"
        errors={errors}
      />
      <br />
      <PasswordInput
        type="confirm_password"
        startElement={<FiLock />}
        {...register("confirm_password", confirmPasswordRules(getValues))}
        placeholder="Confirm Password"
        errors={errors}
      />
      <Flex alignItems={"center"} position="relative" justify="center" align="center" 
      >
      <Button
        mt={4}
        variant="solidPurple"
        type="submit"
        loading={isSubmitting}
        bg="main"
      >
        Sign Up
      </Button>
      <br />
      
      <Text mt={4}>
      <br />
        Already have an account?{" "}
        <RouterLink to="/LoginForm" className="main-link">
          Log In
        </RouterLink>
      </Text>
      </Flex>

    </Box>
    </Flex>

    </Container>
    </Flex>

    </>
  );
}

export default SignUpForm;
