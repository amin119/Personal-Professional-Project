import { Box, Flex, Link, Text, Spinner, useDisclosure, Button } from "@chakra-ui/react"; // Modal related components removed
import JobCard from "../ui/job-card";
import { useEffect, useState } from "react";
import { ApiError } from "../../client/core/ApiError"; // Adjust path as needed
import { JobRead, JobService, JobUpdate } from "@/client";
import { toaster } from "../ui/toaster";
import {
  DialogRoot,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogBody,
  DialogCloseTrigger,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from '@tanstack/react-query';

const colors: Array<"ui.secondary" | "ui.orange" | "ui.main" | "ui.green"> = ["ui.secondary", "ui.orange", "ui.main", "ui.green"];

const ActiveCampaigns = () => {
  const [campaigns, setCampaigns] = useState<JobRead[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { open: isModalOpen, onOpen: onModalOpen, onClose: onModalClose } = useDisclosure();
  const [selectedJobForToggle, setSelectedJobForToggle] = useState<{ id: string, newStatus: boolean, title: string } | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const fetchCampaigns = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const activeCampaigns = await JobService.readJobs({
          isActive: true,
          limit: 8,
        });
        setCampaigns(activeCampaigns);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(`API Error: ${err.message} (Status: ${err.status})`);
          console.error("API Error details:", err.body);
        } else if (err instanceof Error) {
          setError(`Failed to fetch campaigns: ${err.message}`);
        } else {
          setError("An unknown error occurred.");
        }
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  const jobUpdateMutation = useMutation({
    mutationFn: async ({ jobId, jobData }: { jobId: string, jobData: JobUpdate }) => {
      return JobService.updateJob({ id: jobId, requestBody: jobData });
    },
    onSuccess: (updatedJob) => {
      toaster.success({
        type: "success",
        title: "Success",
        description: `Job "${selectedJobForToggle?.title}" status updated to ${updatedJob.is_active ? 'active' : 'inactive'}.`,
      });
      if (!updatedJob.is_active) {
        setCampaigns(prevCampaigns => prevCampaigns.filter(campaign => campaign.id !== updatedJob.id));
      } else {
        queryClient.invalidateQueries({ queryKey: ["jobs", "active"] });
      }
    },
    onError: (err) => {
      let errorMsg = "An unknown error occurred.";
      if (err instanceof ApiError) {
        errorMsg = `API Error: ${err.message} (Status: ${err.status})`;
      } else if (err instanceof Error) {
        errorMsg = `Failed to update job status: ${err.message}`;
      }
      toaster.error({
        type: "error",
        title: "Error updating job",
        description: errorMsg,
      });
    },
    onSettled: () => {
      onModalClose();
      setSelectedJobForToggle(null);
    }
  });

  const handleToggleActive = (jobId: string, newStatus: boolean) => {
    const job = campaigns.find(c => c.id === jobId);
    if (job) {
      setSelectedJobForToggle({ id: jobId, newStatus, title: job.title });
      onModalOpen();
    }
  };

  const confirmToggleActive = () => {
    if (selectedJobForToggle) {
      jobUpdateMutation.mutate({
        jobId: selectedJobForToggle.id,
        jobData: { is_active: selectedJobForToggle.newStatus }
      });
    }
  };

  console.log("Campaigns:", campaigns);

  if (isLoading) {
    return (
      <Flex justifyContent="center" alignItems="center" height="200px">
        <Spinner size="xl" />
      </Flex>
    );
  }

  if (error) {
    toaster.error({
      type: "error",
      title: "Error",
      description: error,
      duration: 5000,
    })
  }

  return (
    <Box p={2}>
      <Flex justifyContent="space-between" alignItems="center" mb={4}>
        <Text fontSize="xl" fontWeight="bold">
          Active Campaigns
        </Text>
        <Link fontSize="md" color="ui.primary" fontWeight="medium" href="/vacancies" _hover={{ textDecoration: "underline" }} marginRight={16}>
          See all →
        </Link>
      </Flex>      <Box
        mt={4}
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "repeat(2, 1fr)",
          md: "repeat(3, 1fr)",
          lg: "repeat(4, 1fr)",
          xl: "repeat(4, 1fr)"
        }}
        gap="4"
        w="100%"
      >
        {campaigns.length === 0 && !isLoading && (
          <Box gridColumn="1 / -1">
            <Text>No active campaigns found.</Text>
          </Box>
        )}
        {campaigns.map((card, index) => (
          <JobCard
            key={card.id || index}
            id={card.id}
            text={card.title}
            applicants={card.applicants_count}
            isActive={card.is_active ?? true}
            onToggleActive={handleToggleActive}
            color={colors[index % colors.length]}
          />
        ))}
      </Box>

      {selectedJobForToggle && (
        <DialogRoot
          open={isModalOpen}
          onOpenChange={(state) => { if (!state.open) onModalClose(); }}
          placement="center"
        >
          <DialogContent
            mx={{ base: 4, md: 0 }}
            bg={"white"} // Explicitly set background
            boxShadow="xl" // Add a shadow for better depth
            borderRadius="lg" // Ensure rounded corners
          >
            <DialogHeader
              pb={2}
              borderBottomWidth="1px"
            >
              <DialogTitle
                fontSize="xl" // Ensure consistent font size
                fontWeight="semibold" // Ensure consistent font weight
              >
                Confirm Status Change
              </DialogTitle>
            </DialogHeader>
            <DialogCloseTrigger disabled={jobUpdateMutation.isPending} />
            <DialogBody py={6} fontSize="md"> {/* Added vertical padding and font size */}
              Are you sure you want to set the job "{selectedJobForToggle.title}" to {selectedJobForToggle.newStatus ? 'active' : 'inactive'}?
              {!selectedJobForToggle.newStatus && " This will remove it from the active campaigns list."}
            </DialogBody>

            <DialogFooter
              borderTopWidth="1px"
              pt={4} // Added padding top
            >
              <Button variant="ghost" onClick={onModalClose} disabled={jobUpdateMutation.isPending} mr={3}>
                Cancel
              </Button>
              <Button
                colorScheme={selectedJobForToggle.newStatus ? "green" : "red"}
                onClick={confirmToggleActive}
                disabled={jobUpdateMutation.isPending}
              >
                Confirm
              </Button>
            </DialogFooter>
          </DialogContent>
        </DialogRoot>
      )}
    </Box>
  );
};

export default ActiveCampaigns;
