import {
  Box,
  Button,
  Flex,
  Heading,
  Input,
  Text,
  Image,
  Container,
  Center,
} from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { type SubmitHandler, useForm } from "react-hook-form";
import { FiMail } from "react-icons/fi";

import { type ApiError, LoginService } from "@/client";
import { Field } from "@/components/ui/field";
import { InputGroup } from "@/components/ui/input-group";
import useCustomToast from "@/hooks/useCustomToast";
import { emailPattern, handleError } from "@/utils";
import { isLoggedIn } from "@/hooks/useAuth";

interface FormData {
  email: string;
}

export const Route = createFileRoute("/recover-password")({
  component: RecoverPassword,
  beforeLoad: async () => {
    if (isLoggedIn()) {
      throw redirect({ to: "/" });
    }
  },
});

function RecoverPassword() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>();

  const { showSuccessToast } = useCustomToast();

  const recoverPassword = async (data: FormData) => {
    await LoginService.recoverPassword({ email: data.email });
  };

  const mutation = useMutation({
    mutationFn: recoverPassword,
    onSuccess: () => {
      showSuccessToast("Password recovery email sent successfully.");
      reset();
    },
    onError: (err: ApiError) => {
      handleError(err);
    },
  });

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    mutation.mutate(data);
  };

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
        {/* Left: Recovery Form */}
        <Flex w="50%" p={8} align="center" justify="center">
          <Container
            as="form"
            onSubmit={handleSubmit(onSubmit)}
            maxW="sm"
            centerContent
          >
            <Heading size="xl" color="ui.main" textAlign="center" mb={4}>
              Password Recovery
            </Heading>
            <Text textAlign="center" mb={6}>
              A password recovery email will be sent to the registered account.
            </Text>

            <Field invalid={!!errors.email} errorText={errors.email?.message}>
              <InputGroup w="100%" startElement={<FiMail />}>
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

            <Center w="100%" mt={6}>
              <Button variant="solidPurple" type="submit" loading={isSubmitting}>
                Continue
              </Button>
            </Center>
          </Container>
        </Flex>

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
            Trouble signing in? Enter your email to recover your password.
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
}
