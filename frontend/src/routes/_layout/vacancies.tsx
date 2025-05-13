import { createFileRoute } from "@tanstack/react-router";
import { Box, Flex } from "@chakra-ui/react";
import RecruiterSpace from "@/components/Vacancies/RecruiterSpace";

export const Route = createFileRoute("/_layout/vacancies")({
  component: Vacancies,
})

function Vacancies() {
  return (
    <>
      <Flex direction="column" w="100vw" h="100vh" p={0} m={0}>
        <Box flex="1" pt={12} m={4} w="100%" h="100%">
          <RecruiterSpace />
        </Box>
      </Flex>
    </>
  );
}
