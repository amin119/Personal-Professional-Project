import { useEffect, useState } from "react";
import { Box, Flex, Spinner, Text, Button, useDisclosure } from "@chakra-ui/react";
import { JobService, JobRead, JobUpdate, ApiError } from "@/client";
import JobCard from "@/components/ui/job-card";
import { toaster } from "@/components/ui/toaster";
import {
    DialogRoot,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogBody,
    DialogCloseTrigger,
} from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router"; // Import useNavigate

const RecruiterSpace = () => {
    const [jobs, setJobs] = useState<JobRead[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const queryClient = useQueryClient();
    const navigate = useNavigate(); // Initialize useNavigate

    const { open: isDeleteModalOpen, onOpen: onDeleteModalOpen, onClose: onDeleteModalClose } = useDisclosure();
    const [selectedJobForDelete, setSelectedJobForDelete] = useState<JobRead | null>(null);

    const { open: isToggleStatusModalOpen, onOpen: onToggleStatusModalOpen, onClose: onToggleStatusModalClose } = useDisclosure();
    const [selectedJobForToggle, setSelectedJobForToggle] = useState<{ id: string, newStatus: boolean, title: string } | null>(null);

    const fetchJobs = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Fetch all jobs (active and inactive) by not passing any isActive filter
            const allJobs = await JobService.readJobs({});
            setJobs(allJobs);
        } catch (err) {
            let errorMsg = "An unknown error occurred.";
            if (err instanceof ApiError) {
                errorMsg = `API Error: ${err.message} (Status: ${err.status})`;
            } else if (err instanceof Error) {
                errorMsg = `Failed to fetch jobs: ${err.message}`;
            }
            setError(errorMsg);
            toaster.error({
                type: "error",
                title: "Error fetching jobs",
                description: errorMsg,
            });
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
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
            queryClient.invalidateQueries({ queryKey: ["jobs"] }); // Invalidate all jobs query
            fetchJobs(); // Refetch jobs to update the list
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
            onToggleStatusModalClose();
            setSelectedJobForToggle(null);
        }
    });

    const jobDeleteMutation = useMutation({
        mutationFn: async (jobId: string) => {
            return JobService.deleteJob({ id: jobId });
        },
        onSuccess: () => {
            toaster.success({
                type: "success",
                title: "Success",
                description: `Job "${selectedJobForDelete?.title}" deleted successfully.`,
            });
            queryClient.invalidateQueries({ queryKey: ["jobs"] });
            fetchJobs(); // Refetch jobs
        },
        onError: (err) => {
            let errorMsg = "An unknown error occurred.";
            if (err instanceof ApiError) {
                errorMsg = `API Error: ${err.message} (Status: ${err.status})`;
            } else if (err instanceof Error) {
                errorMsg = `Failed to delete job: ${err.message}`;
            }
            toaster.error({
                type: "error",
                title: "Error deleting job",
                description: errorMsg,
            });
        },
        onSettled: () => {
            onDeleteModalClose();
            setSelectedJobForDelete(null);
        }
    });


    const handleToggleActive = (jobId: string, newStatus: boolean) => {
        const job = jobs.find(j => j.id === jobId);
        if (job) {
            setSelectedJobForToggle({ id: jobId, newStatus, title: job.title });
            onToggleStatusModalOpen();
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

    const handleDeleteJob = (jobId: string) => {
        const job = jobs.find(j => j.id === jobId);
        if (job) {
            setSelectedJobForDelete(job);
            onDeleteModalOpen();
        }
    };

    const confirmDeleteJob = () => {
        if (selectedJobForDelete) {
            jobDeleteMutation.mutate(selectedJobForDelete.id);
        }
    };

    const handleViewDetails = (jobId: string) => {
        navigate({ to: "/jobs/$jobId", params: { jobId } });
    };

    const handleEditJob = (jobId: string) => {
        // TODO: Implement edit job logic (e.g., navigate to an edit page or open an edit modal)
        toaster.info({ title: "Edit Job", description: `Editing job ID: ${jobId}` });
    };

    if (isLoading) {
        return (
            <Flex justifyContent="center" alignItems="center" height="200px">
                <Spinner size="xl" />
            </Flex>
        );
    }

    if (error) {
        return (
            <Flex justifyContent="center" alignItems="center" height="200px">
                <Text color="red.500">{error}</Text>
            </Flex>
        );
    } return (
        <Box p={4} w="100%" maxW="100dvw" overflowX="hidden" >
            <Text fontSize="2xl" fontWeight="bold" mb={6}>
                Recruiter Space - All Job Positions
            </Text>
            <Box
                mt={4}
                display="grid"
                gridTemplateColumns={{
                    base: "1fr",
                    sm: "repeat(2, 1fr)",
                    md: "repeat(2, 1fr)",
                    lg: "repeat(3, 1fr)",
                    xl: "repeat(3, 1fr)",
                    "2xl": "repeat(4, 1fr)"
                }}
                gap={{ base: "3", md: "4", lg: "6" }}
                w="90%"
                maxW="100%"
                overflowX="hidden"
            >
                {jobs.length === 0 && !isLoading && (
                    <Box gridColumn="1 / -1">
                        <Text>No job positions found.</Text>
                    </Box>
                )}
                {jobs.map((job, index) => (
                    <JobCard
                        key={job.id}
                        id={job.id}
                        text={job.title}
                        applicants={job.applicants_count}
                        isActive={job.is_active ?? false}
                        onToggleActive={handleToggleActive}
                        onViewDetails={handleViewDetails}
                        onEdit={handleEditJob}
                        type="large"
                        onDelete={handleDeleteJob}
                        // You can cycle colors or assign based on status/type if needed
                        color={index % 4 == 0 ? "ui.green" : index % 4 == 1 ? "ui.secondary" : index % 4 == 2 ? "ui.orange" : "ui.main"}
                    />
                ))}
            </Box>

            {/* Toggle Active Status Confirmation Modal */}
            {selectedJobForToggle && (
                <DialogRoot
                    open={isToggleStatusModalOpen}
                    onOpenChange={(state) => { if (!state.open) onToggleStatusModalClose(); }}
                    placement="center"
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirm Status Change</DialogTitle>
                        </DialogHeader>
                        <DialogCloseTrigger disabled={jobUpdateMutation.isPending} />
                        <DialogBody py={6}>
                            Are you sure you want to set the job "{selectedJobForToggle.title}" to {selectedJobForToggle.newStatus ? 'active' : 'inactive'}?
                        </DialogBody>
                        <DialogFooter>
                            <Button variant="ghost" onClick={onToggleStatusModalClose} disabled={jobUpdateMutation.isPending} mr={3}>
                                Cancel
                            </Button>
                            <Button
                                colorScheme={selectedJobForToggle.newStatus ? "green" : "red"}
                                onClick={confirmToggleActive}
                                loading={jobUpdateMutation.isPending}
                            >
                                Confirm
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </DialogRoot>
            )}

            {/* Delete Job Confirmation Modal */}
            {selectedJobForDelete && (
                <DialogRoot
                    open={isDeleteModalOpen}
                    onOpenChange={(state) => { if (!state.open) onDeleteModalClose(); }}
                    placement="center"
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Confirm Deletion</DialogTitle>
                        </DialogHeader>
                        <DialogCloseTrigger disabled={jobDeleteMutation.isPending} />
                        <DialogBody py={6}>
                            Are you sure you want to permanently delete the job "{selectedJobForDelete.title}"? This action cannot be undone.
                        </DialogBody>
                        <DialogFooter>
                            <Button variant="ghost" onClick={onDeleteModalClose} disabled={jobDeleteMutation.isPending} mr={3}>
                                Cancel
                            </Button>
                            <Button
                                colorScheme="red"
                                onClick={confirmDeleteJob}
                                loading={jobDeleteMutation.isPending}
                            >
                                Delete
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </DialogRoot>
            )}
        </Box>
    );
};

export default RecruiterSpace;

