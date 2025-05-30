import {
  Card,
  Text,
  Flex,
  VStack,
  Box,
} from "@chakra-ui/react";
import React from "react";
import { Candidate } from "../../client";

interface CardProps {
  candidate: Candidate;
  isMobile?: boolean;
}

const getElapsedTime = (pastIsoString: string | undefined) => {
  if (!pastIsoString) return "N/A";
  const now = Date.now();
  const pastTime = new Date(pastIsoString).getTime();
  const diffMs = now - pastTime;

  const minutes = Math.floor(diffMs / (1000 * 60));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;

  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days < 30) return `${days} day${days !== 1 ? "s" : ""} ago`;

  const months = Math.floor(days / 30);
  return `${months} month${months !== 1 ? "s" : ""} ago`;
};

export const ApplicantCard: React.FC<CardProps> = ({ candidate, isMobile = false }) => {
  const candidateName = candidate.name || "Unknown Applicant";
  const candidateStatus = candidate.status || "N/A";
  const candidateAppliedAt = candidate.applied_at;

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'hired': return 'green';
      case 'rejected': return 'red';
      case 'interview': return 'blue';
      case 'screening': return 'orange';
      case 'tests': return 'purple';
      default: return 'gray';
    }
  };
  return (
    <Card.Root
      w="100%"
      variant="outline"
      bg="white"
      borderRadius="lg"
      transition="all 0.2s"
      _hover={{
        shadow: "md",
        transform: isMobile ? "none" : "translateY(-1px)",
        borderColor: "blue.200",
      }}
      cursor="pointer"
      // Improve touch targets on mobile
      minH={isMobile ? "80px" : "auto"}
    >
      <Card.Body p={{ base: 3, md: 4 }}>
        <VStack gap={{ base: 2, md: 3 }} align="stretch">
          {/* Header with avatar and name */}
          <Flex direction="row" align="center" gap={{ base: 2, md: 3 }}>
            <Box
              w={{ base: "36px", md: "40px" }}
              h={{ base: "36px", md: "40px" }}
              borderRadius="full"
              bg="blue.50"
              display="flex"
              alignItems="center"
              justifyContent="center"
              flexShrink={0}
              border="2px solid"
              borderColor="blue.100"
            >
              <Text fontSize={{ base: "md", md: "lg" }} fontWeight="bold" color="blue.600">
                {candidateName.charAt(0).toUpperCase()}
              </Text>
            </Box>
            <Box flex={1} minW={0}>
              <Text
                fontSize={{ base: "xs", md: "sm" }}
                fontWeight="semibold"
                color="gray.800"
                overflow="hidden"
                textOverflow="ellipsis"
                whiteSpace="nowrap"
                title={candidateName}
                lineHeight="1.2"
              >
                {candidateName}
              </Text>
              <Text
                fontSize="xs"
                color="gray.500"
                overflow="hidden"
                textOverflow="ellipsis"
                whiteSpace="nowrap"
                title={candidate.email || "No email"}
                lineHeight="1.2"
              >
                {candidate.email || "No email"}
              </Text>
            </Box>
          </Flex>

          {/* Status and timing */}
          <Flex direction="column" gap={{ base: 1, md: 2 }}>
            <Box>
              <Text
                fontSize="xs"
                fontWeight="medium"
                color={`${getStatusColor(candidateStatus)}.600`}
                textTransform="capitalize"
                bg={`${getStatusColor(candidateStatus)}.50`}
                px={2}
                py={1}
                borderRadius="md"
                display="inline-block"
              >
                {candidateStatus}
              </Text>
            </Box>

            <Flex align="center" justify="space-between">
              <Text fontSize="xs" color="gray.500">
                Applied
              </Text>
              <Flex align="center" gap={1}>
                <Box w="2" h="2" bg="gray.400" borderRadius="full" />
                <Text fontSize="xs" color="gray.500">
                  {getElapsedTime(candidateAppliedAt ?? undefined)}
                </Text>
              </Flex>
            </Flex>
          </Flex>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default ApplicantCard;
