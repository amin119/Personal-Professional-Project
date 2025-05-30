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
  { title: "Hired", statusMatcher: (s) => s === "hired", color: "ui.primary" },
  { title: "Rejected", statusMatcher: (s) => s === "rejected", color: "ui.orange" },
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
  }, [jobId]); return (
    <Box w="100%" p={{ base: 3, md: 4 }}>
      {/* Header Section */}
      <Flex
        direction={{ base: "column", sm: "row" }}
        justify="space-between"
        align={{ base: "start", sm: "center" }}
        mb={{ base: 4, md: 6 }}
        gap={{ base: 3, sm: 0 }}
      >
        <Flex align="center" gap={3}>
          <Text fontSize={{ base: "lg", md: "xl" }} fontWeight="bold" color="gray.700">
            Candidates Pipeline
          </Text>
          <Box
            minW="32px"
            h="32px"
            px={3}
            display="flex"
            alignItems="center"
            justifyContent="center"
            borderRadius="full"
            bg="blue.50"
            border="1px solid"
            borderColor="blue.200"
          >
            <Text fontSize="sm" fontWeight="medium" color="blue.600">
              {loading ? <Spinner size="xs" /> : candidates.length}
            </Text>
          </Box>
        </Flex>
        {/* Future: Add filter/sort controls here */}
        <Box>
          <Text
            fontSize="sm"
            color="gray.500"
            display={{ base: "none", md: "block" }}
          >
            Drag and drop to move candidates between stages
          </Text>
          <Text
            fontSize="xs"
            color="gray.500"
            display={{ base: "block", md: "none" }}
          >
            Swipe to view all stages
          </Text>
        </Box>
      </Flex>

      {/* Loading State */}
      {loading && (
        <Flex justifyContent="center" alignItems="center" h="300px">
          <Box textAlign="center">
            <Spinner size="xl" color="blue.500" mb={4} />
            <Text color="gray.600">Loading candidates...</Text>
          </Box>
        </Flex>
      )}

      {/* Error State */}
      {error && (
        <Flex justifyContent="center" alignItems="center" h="300px">
          <Box textAlign="center" p={6} borderRadius="lg" bg="red.50" border="1px solid" borderColor="red.200">
            <Text color="red.600" fontSize="lg" fontWeight="medium" mb={2}>
              Error Loading Candidates
            </Text>
            <Text color="red.500" fontSize="sm">{error}</Text>
          </Box>
        </Flex>
      )}      {/* Pipeline Columns */}
      {!loading && !error && (
        <Box>
          {/* Mobile View (< 768px) - Stack columns vertically */}
          <Box display={{ base: "block", md: "none" }}>
            <Flex direction="column" gap={4}>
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
                    isMobile={true}
                  />
                );
              })}
            </Flex>
          </Box>

          {/* Tablet View (768px - 1024px) - Horizontal scroll with smaller columns */}
          <Box display={{ base: "none", md: "block", xl: "none" }}>
            <Box
              overflowX="auto"
              pb={4}
              px={2}
              css={{
                '&::-webkit-scrollbar': {
                  height: '8px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: '#a8a8a8',
                },
                scrollBehavior: 'smooth',
              }}
            >
              <Flex gap={4} minW="fit-content" py={2}>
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
                      isMobile={false}
                    />
                  );
                })}
              </Flex>
            </Box>
          </Box>

          {/* Desktop View (> 1280px) - Full width columns */}
          <Box display={{ base: "none", xl: "block" }}>
            <Box
              overflowX="auto"
              pb={4}
              css={{
                '&::-webkit-scrollbar': {
                  height: '8px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '4px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: '#a8a8a8',
                },
              }}
            >
              <Flex gap={6} minW="fit-content" py={2}>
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
                      isMobile={false}
                    />
                  );
                })}
              </Flex>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
