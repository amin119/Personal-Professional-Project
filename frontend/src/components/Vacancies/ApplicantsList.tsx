import { useEffect, useState } from "react";
import { Box, Spinner, Text, VStack } from "@chakra-ui/react";
import TitleCard from "../ui/title-card";
import ApplicantCard from "../ui/applicant-card";
import React from "react";
interface Applicant {
  id: string;
}

interface ApplicantsListProps {
    color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green"| "ui.primary";
  title: string;
  number: number;
}

export default function ApplicantsList({ color, title, number }: ApplicantsListProps) {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchApplicants() {
      setLoading(true);
      try {
//TODO the Address of the API should be changed to the one used in the backend
        {/*const res = await fetch(`/api/applicants?status=${encodeURIComponent(title.toLowerCase())}`);
        if (!res.ok) {
          throw new Error("Failed to fetch applicants");
        }
        const data = await res.json();
        setApplicants(data);*/}
        //  MOCK DATA (no backend testing)
        const mockData: Applicant[] = [
                { id: "1" },
                { id: "2" },
                { id: "3" },
              ];
        setApplicants(mockData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchApplicants();
  }, [title]);

  return (
    <Box flexDirection="column" p={2}>
      <TitleCard title={title} number={number} color={color}/>
      <VStack align="stretch"mt={4}>
        {loading && <Spinner />}
        {error && <Text color="red.500">Error: {error}</Text>}
        {!loading && !error && applicants.length === 0 && (
          <Text>No applicants found.</Text>
        )}
        {!loading &&
          applicants.map((applicant) => (
            <ApplicantCard key={applicant.id} applicantId={applicant.id} />
          ))}
      </VStack>
    </Box>
  );
}
