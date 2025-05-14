import { useEffect, useState } from "react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import { CandidatesService, Candidate, ApiError } from "@/client";
import ApplicantsList from "./ApplicantsList";
// import FiltersSelection from "./FiltersSelection"; // Keep for future filter implementation

// Define the expected structure for a status column
interface StatusColumn {
  title: string;
  // A function to determine if a candidate belongs to this column based on their status
  statusMatcher: (candidateStatus: string | null | undefined) => boolean;
  color: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green" | "ui.primary";
}

// Configuration for each status column
const statusColumnsConfig: StatusColumn[] = [
  { title: "New applied", statusMatcher: (s) => s === "applied", color: "ui.secondary" },
  { title: "Screening", statusMatcher: (s) => s === "screening", color: "ui.orange" },
  { title: "Interview", statusMatcher: (s) => s === "interview", color: "ui.main" },
  { title: "Tests", statusMatcher: (s) => s === "tests", color: "ui.green" },
  { title: "Hired", statusMatcher: (s) => s === "hired", color: "ui.primary" },
];

interface CandidatesTabProps {
  jobId: string; // jobId is essential for fetching candidates
}

export default function CandidatesTab({ jobId }: CandidatesTabProps) {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!jobId) {
      setLoading(false);
      setError("Job ID is required to fetch candidates.");
      setCandidates([]);
      return;
    }

    const fetchCandidatesForJob = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await CandidatesService.readCandidatesByJob({ jobId });
        setCandidates(response.data || []);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(`API Error: ${err.message} (Status: ${err.status})`);
        } else if (err instanceof Error) {
          setError(`Failed to fetch candidates: ${err.message}`);
        } else {
          setError("An unknown error occurred while fetching candidates.");
        }
        setCandidates([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidatesForJob();
  }, [jobId]);

  return (
    <Flex display="flex" flexDirection="column" gap={4} p={2} width="100%">
      <Flex>
        <h3>Total Candidates</h3>
        <Box
          w="auto" // Adjust width to content
          minW="25px" // Ensure minimum width
          h="25px"
          px={2} // Add some padding
          display="flex"
          alignItems="center"
          mx={6}
          justifyContent="center"
          borderRadius="7px"
          bg="rgba(217, 217, 217, 1)"
        >
          <Text fontSize="sm">{loading ? <Spinner size="xs" /> : candidates.length}</Text>
        </Box>
      </Flex>
      {/* 
      TODO: Re-integrate FiltersSelection and apply its logic to the candidates list
      <Flex>
        <FiltersSelection 
          items={[
            { title: "All Candidates", value: "All Candidates" },
            { title: "From Newest to Oldest", value: "From Newest to Oldest" },
            // ... other filter items
          ]}
        />
      </Flex> 
      */}

      {loading && (
        <Flex justifyContent="center" alignItems="center" height="200px">
          <Spinner size="xl" />
        </Flex>
      )}
      {error && (
        <Flex justifyContent="center" alignItems="center" height="200px">
          <Text color="red.500" textAlign="center">{error}</Text>
        </Flex>
      )}
      {!loading && !error && (
        <Flex direction="row" gap={4} flexWrap="nowrap" overflowX="auto" width="100%" py={2}>
          {statusColumnsConfig.map((column) => {
            const columnCandidates = candidates.filter(candidate =>
              column.statusMatcher(candidate.status)
            );
            return (
              <ApplicantsList
                key={column.title}
                title={column.title}
                candidates={columnCandidates}
                color={column.color}
                isLoading={loading}
              />
            );
          })}
        </Flex>
      )}
    </Flex>
  );
}
