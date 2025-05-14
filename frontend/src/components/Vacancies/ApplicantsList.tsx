import { Box, Spinner, Text, VStack, Flex } from "@chakra-ui/react";
import TitleCard from "../ui/title-card";
import ApplicantCard from "../ui/applicant-card";
import { Candidate } from "../../client";

interface ApplicantsListProps {
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green" | "ui.primary";
  title: string;
  candidates: Candidate[];
  isLoading?: boolean; // Optional: if parent wants to indicate loading per list
}

export default function ApplicantsList({ color, title, candidates, isLoading }: ApplicantsListProps) {
  if (isLoading) {
    return (
      <Box flexDirection="column" p={2} flex="1" minWidth="200px" borderColor="gray.200">
        <TitleCard title={title} number={0} color={color} />
        <Flex justify="center" align="center" h="100px">
          <Spinner />
        </Flex>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" p={2} flex="1" minWidth="200px" h="fit-content">
      <TitleCard title={title} number={candidates.length} color={color} />
      <VStack align="stretch" mt={4} gap={4}>
        {candidates.length === 0 && (
          <Text textAlign="center" fontSize="sm" color="gray.500">No candidates in this stage.</Text>
        )}
        {candidates.map((candidate) => (
          <ApplicantCard key={candidate.id} candidate={candidate} />
        ))}
      </VStack>
    </Box>
  );
}
