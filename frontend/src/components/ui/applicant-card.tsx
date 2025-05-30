import {
  Card,
  Image,
  Text,
  Flex,
  Separator,
  VStack,
} from "@chakra-ui/react";
import React from "react";
import { Candidate } from "../../client"; // Changed to relative path

interface CardProps {
  candidate: Candidate;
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

export const ApplicantCard: React.FC<CardProps> = ({ candidate }) => {
  const placeholderPhoto = "/assets/images/avatar.png";
  const candidateName = candidate.name || "Unknown Applicant";
  const candidateStatus = candidate.status || "N/A";
  const candidateAppliedAt = candidate.applied_at;

  return (
    <Card.Root maxW={"240px"} minW={"220px"} flex="1 1 auto" height="auto" className="card-root" variant="outline">
      <Card.Body p={3}>
        <VStack gap={2} align="stretch"> {/* Changed spacing to gap */}
          <Flex direction="row" align="center">
            <Image
              src={placeholderPhoto}
              alt="Applicant Photo"
              borderRadius="full"
              boxSize="36px"
              mr={2}
            />
            <Text fontWeight="bold" fontSize="sm">{candidateName}</Text> {/* Removed noOfLines */}
          </Flex>

          <Separator />

          <Flex direction="row" align="center" justify="space-between" mt={1}>
            <Text fontSize="xs" color="gray.600"> {/* Removed noOfLines */}
              Status: {candidateStatus}
            </Text>
            <Flex align="center">
              <Image
                src="/assets/icons/clock1.svg"
                alt="Clock Icon"
                boxSize="12px"
                mr={1}
              />
              <Text fontSize="xs">{getElapsedTime(candidateAppliedAt ?? undefined)}</Text>
            </Flex>
          </Flex>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};

export default ApplicantCard;
