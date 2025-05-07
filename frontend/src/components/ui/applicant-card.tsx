import {
    Card,
    Stack,
    Image,
    Text,
    Spinner,
    Flex,
    Separator,
  } from "@chakra-ui/react";
  import axios from "axios";
  import React, { useEffect, useState } from "react";
  import { RatingGroup } from "@chakra-ui/react";
  
  interface CardProps {
    applicantId: string;
  }
  
  interface ApplicantData {
    applicantPhoto: string;
    rate: string; 
    time: string;
    applicantName: string;
  }
  
  const getElapsedTime = (past: string) => {
    const now = Date.now();
    const pastTime = new Date(past).getTime();
    const diffMs = now - pastTime;
  
    const minutes = Math.floor(diffMs / (1000 * 60));
    if (minutes < 60) return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    if (hours < 24) return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (days < 30) return `${days} day${days !== 1 ? "s" : ""} ago`;
  
    const months = Math.floor(days / 30);
    return `${months} month${months !== 1 ? "s" : ""} ago`;
  };
  
  export const ApplicantCard: React.FC<CardProps> = ({ applicantId }) => {
    const [applicant, setApplicant] = useState<ApplicantData | null>(null);
    const [loading, setLoading] = useState(true);
  
    const USE_MOCK = true;

    useEffect(() => {
      const fetchApplicant = async () => {
        try {
          if (USE_MOCK) {
            const mockData: ApplicantData = {
              applicantPhoto: "assets/images/avatar.png",
              rate: "4.5",
              time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
              applicantName: "Eya Mhamdi",
            };
            await new Promise((resolve) => setTimeout(resolve, 1000));
            setApplicant(mockData);
          } else {
            const response = await axios.get(`/api/applicants/${applicantId}`);
            setApplicant(response.data);
          }
        } catch (error) {
          console.error("Error fetching applicant:", error);
        } finally {
          setLoading(false);
        }
      };
    
      fetchApplicant();
    }, [applicantId]);
    
  
    if (loading) {
      return <Spinner size="lg" />;
    }
  
    if (!applicant) {
      return <Text color="red.500">Failed to load applicant data.</Text>;
    }
  
    return (
      <Stack gap="4" direction="column" wrap="wrap">
        <Card.Root maxW={"260px"} flex="1 1 0" height="auto" className="card-root">
          <Card.Body p={4}>
            <Stack direction="column">
              <Flex direction="row" align="center" mb={2}>
                <Image
                  src={applicant.applicantPhoto}
                  alt="Applicant Photo"
                  borderRadius="full"
                  width="36px"
                  height="36px"
                  mr={2}
                />
                <Text fontWeight="bold">{applicant.applicantName}</Text>
              </Flex>
  
              <Separator />
  
              <Flex direction="row" align="center" justify="space-between">
                <RatingGroup.Root
                  readOnly
                  count={5}
                  defaultValue={parseFloat(applicant.rate)}
                  size="sm"
                  colorPalette="yellow"
                >
                  <RatingGroup.HiddenInput />
                  <RatingGroup.Control />
                </RatingGroup.Root>
  
                <Flex align="center">
                  <Image
                    src="/assets/icons/clock1.svg"
                    alt="Clock Icon"
                    width="12px"
                    height="12px"
                    mr={1}
                  />
                  <Text fontSize="sm">{getElapsedTime(applicant.time)}</Text>
                </Flex>
              </Flex>
            </Stack>
          </Card.Body>
        </Card.Root>
      </Stack>
    );
  };
  
  export default ApplicantCard;
  