import {
  Box,
  Flex,
  Heading,
  Text,
  Image,
  Container,
  Center,
} from "@chakra-ui/react";
import { useMutation } from "@tanstack/react-query";
import {
  createFileRoute,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { type SubmitHandler, useForm } from "react-hook-form";
import { FiLock } from "react-icons/fi";

import {
  type ApiError,
  LoginService,
  type NewPassword,
} from "@/client";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { isLoggedIn } from "@/hooks/useAuth";
import useCustomToast from "@/hooks/useCustomToast";
import {
  confirmPasswordRules,
  handleError,
  passwordRules,
} from "@/utils";

interface NewPasswordForm extends NewPassword {
  confirm_password: string;
}

export const Route = createFileRoute("/reset-password")({
  component: ResetPassword,
  beforeLoad: async () => {
    if (isLoggedIn()) {
      throw redirect({
        to: "/",
      });
    }
  },
});

function ResetPassword() {
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<NewPasswordForm>({
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      new_password: "",
    },
  });

  const { showSuccessToast } = useCustomToast();
  const navigate = useNavigate();

  const resetPassword = async (data: NewPassword) => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) return;
    await LoginService.resetPassword({
      requestBody: {
        new_password: data.new_password,
        token: token,
      },
    });
  };

  const mutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      showSuccessToast("Password updated successfully.");
      reset();
      navigate({ to: "/auth" });
    },
    onError: (err: ApiError) => {
      handleError(err);
    },
  });

  const onSubmit: SubmitHandler<NewPasswordForm> = async (data) => {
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
        <Flex w="50%" p={8} align="center" justify="center">
          <Container
            as="form"
            onSubmit={handleSubmit(onSubmit)}
            maxW="sm"
            centerContent
          >
            <Heading size="xl" color="ui.main" textAlign="center" mb={4}>
              Reset Password
            </Heading>
            <Text textAlign="center" mb={6}>
              Please enter your new password and confirm it to reset your password.
            </Text>

            <PasswordInput
              startElement={<FiLock />}
              type="new_password"
              errors={errors}
              {...register("new_password", passwordRules())}
              placeholder="New Password"
            />
<br />
            <PasswordInput
              startElement={<FiLock />}
              type="confirm_password"
              errors={errors}
              {...register("confirm_password", confirmPasswordRules(getValues))}
              placeholder="Confirm Password"
            />

            <Center w="100%" mt={6}>
              <Button variant="solidPurple" type="submit">
                Reset Password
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
            Set a strong password to keep your account secure.
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
}
