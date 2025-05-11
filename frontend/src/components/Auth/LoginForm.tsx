import { Box, Container, Flex, Image, Input, Text } from "@chakra-ui/react"
import {
  Link as RouterLink,

} from "@tanstack/react-router"
import { type SubmitHandler, useForm } from "react-hook-form"
import { FiLock, FiMail } from "react-icons/fi"

import type { Body_login_login_access_token as AccessToken } from "../../client"
import { Button } from "../ui/button"
import { Field } from "../ui/field"
import { InputGroup } from "../ui/input-group"
import { PasswordInput } from "../ui/password-input"
import useAuth from "../../hooks/useAuth"
import { emailPattern, passwordRules } from "../../utils"
import Logo from "/assets/images/favicon.svg"


export default function LoginForm({ switchToSignUp }: { switchToSignUp: () => void }) {
  const { loginMutation, error, resetError } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AccessToken>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const onSubmit: SubmitHandler<AccessToken> = async (data) => {
    if (isSubmitting) return

    resetError()

    try {
      await loginMutation.mutateAsync(data)
    } catch {
    }
  }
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
          <Flex position="relative" justify="center" align="center" mb={4}>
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
              Sign In
            </Text>

          </Flex>

          <Field
            invalid={!!errors.username}
            errorText={errors.username?.message || !!error}
          >
            <InputGroup w="100%" startElement={<FiMail />}>
              <Input
                id="username"
                {...register("username", {
                  required: "Username is required",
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
          <RouterLink to="/recover-password" className="main-link">
            Forgot Password?
          </RouterLink>
          <Button variant="solid" type="submit" loading={isSubmitting} size="md">
            Log In
          </Button>
          <Text>
            Don't have an account?{" "}
            <Box as="button" className="main-link" onClick={switchToSignUp}>
              Sign Up
            </Box>
          </Text>
        </Container>
      </Flex>
    </>
  )
}

