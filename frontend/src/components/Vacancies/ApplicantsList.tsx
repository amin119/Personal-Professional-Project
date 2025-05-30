import { Box, Spinner, Text, VStack, Flex } from "@chakra-ui/react";
import TitleCard from "../ui/title-card";
import ApplicantCard from "../ui/applicant-card";
import { Candidate } from "../../client";

interface ApplicantsListProps {
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green" | "ui.primary";
  title: string;
  candidates: Candidate[];
  isLoading?: boolean;
  isMobile?: boolean;
}

export default function ApplicantsList({ color, title, candidates, isLoading, isMobile = false }: ApplicantsListProps) {
  if (isLoading) {
    return (
      <Box
        w={isMobile ? "100%" : { base: "250px", md: "260px", xl: "280px" }}
        minW={isMobile ? "auto" : { base: "250px", md: "260px", xl: "280px" }}
        flexShrink={0}
        p={{ base: 2, md: 3 }}
        bg="white"
        borderRadius="xl"
        border="1px solid"
        borderColor="gray.200"
        shadow="sm"
      >
        <TitleCard title={title} number={0} color={color} isMobile={isMobile} />
        <Flex justify="center" align="center" h="120px">
          <Spinner color="blue.500" />
        </Flex>
      </Box>
    );
  }

  return (
    <Box
      w={isMobile ? "100%" : { base: "250px", md: "260px", xl: "280px" }}
      minW={isMobile ? "auto" : { base: "250px", md: "260px", xl: "280px" }}
      flexShrink={0}
      bg="white"
      borderRadius="xl"
      border="1px solid"
      borderColor="gray.200"
      shadow="sm"
      transition="all 0.2s"
      _hover={{
        shadow: "md",
        transform: isMobile ? "none" : "translateY(-2px)",
      }}
    >
      <Box
        p={{ base: 3, md: 4 }}
        borderBottom="1px solid"
        borderColor="gray.100"
      >
        <TitleCard title={title} number={candidates.length} color={color} isMobile={isMobile} />
      </Box>

      <Box
        p={{ base: 2, md: 3 }}
        maxH={isMobile ? "auto" : { base: "400px", md: "450px", xl: "500px" }}
        overflowY={isMobile ? "visible" : "auto"}
        css={!isMobile ? {
          '&::-webkit-scrollbar': {
            width: '4px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '2px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#c1c1c1',
            borderRadius: '2px',
          },
        } : {}}
      >
        <VStack align="stretch" gap={{ base: 2, md: 3 }}>
          {candidates.length === 0 ? (
            <Box textAlign="center" py={8}>
              <Text fontSize="sm" color="gray.500" mb={2}>
                No candidates in this stage
              </Text>
              <Text fontSize="xs" color="gray.400">
                Candidates will appear here when they reach this stage
              </Text>
            </Box>
          ) : (
            candidates.map((candidate) => (
              <ApplicantCard
                key={candidate.id}
                candidate={candidate}
                isMobile={isMobile}
              />
            ))
          )}
        </VStack>
      </Box>
    </Box>
  );
}
