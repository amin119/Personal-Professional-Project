import React, { useState } from "react";
import {
    Box,
    Button,
    Flex,
    Text,
    Input,
    Table,
    Spinner,
    Badge,
    IconButton,
    HStack,
    VStack,
    Card,
    Heading,
    Textarea,
    Stack,
} from "@chakra-ui/react";
import {
    DialogRoot,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogBody,
    DialogFooter,
    DialogCloseTrigger,
} from "@/components/ui/dialog";
import { toaster } from "@/components/ui/toaster";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    CandidatesService,
    HrService,
    InterviewsService,
    Candidate,
    InterviewCreate,
    CandidateUpdate,
    ApiError,
} from "@/client";
import {
    FiSearch,
    FiEdit,
    FiTrash2,
    FiMail,
    FiCalendar,
    FiUser,
    FiShield,
} from "react-icons/fi";
import { Field } from "@/components/ui/field";
import { InputGroup } from "@/components/ui/input-group";
import useAuth from "@/hooks/useAuth";

interface CandidateManagementTabProps {
    jobId: string;
}

const statusOptions = [
    { value: "applied", label: "Applied", color: "gray" },
    { value: "screening", label: "Screening", color: "blue" },
    { value: "interview", label: "Interview", color: "orange" },
    { value: "tests", label: "Tests", color: "purple" },
    { value: "hired", label: "Hired", color: "green" },
    { value: "rejected", label: "Rejected", color: "red" },
];

const CandidateManagementTab: React.FC<CandidateManagementTabProps> = ({ jobId }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
    const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
    const { user } = useAuth();
    // Form states
    const [editForm, setEditForm] = useState({
        name: "",
        email: "",
        phone_number: "",
        status: "",
    });

    const [scheduleForm, setScheduleForm] = useState({
        scheduled_date: "",
        interview_mode: "in_person",
        interview_type: "initial",
        location: "",
        duration: 60,
        notes: "",
    });

    // Query client for invalidating queries
    const queryClient = useQueryClient();

    // Fetch candidates for the job
    const {
        data: candidatesResponse,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["candidates", jobId],
        queryFn: () => CandidatesService.readCandidatesByJob({ jobId }),
        enabled: !!jobId,
    });

    const candidates = candidatesResponse?.data || [];

    // Filter candidates based on search term and status
    const filteredCandidates = candidates.filter((candidate) => {
        const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            candidate.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === "all" || candidate.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Mutations
    const updateCandidateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: CandidateUpdate }) =>
            CandidatesService.updateCandidate({ id, requestBody: data }),
        onSuccess: () => {
            toaster.create({
                title: "Success",
                description: "Candidate updated successfully",
                type: "success",
            });
            setIsEditModalOpen(false);
            setSelectedCandidate(null);
            // Invalidate and refetch candidates to show updated data
            queryClient.invalidateQueries({ queryKey: ["candidates", jobId] });
        },
        onError: (error: ApiError) => {
            toaster.create({
                title: "Error",
                description: `Failed to update candidate: ${error.message}`,
                type: "error",
            });
        },
    });

    const deleteCandidateMutation = useMutation({
        mutationFn: (id: string) => CandidatesService.deleteCandidate({ id }), onSuccess: () => {
            toaster.create({
                title: "Success",
                description: "Candidate deleted successfully",
                type: "success",
            });
            setIsDeleteModalOpen(false);
            setSelectedCandidate(null);
            // Invalidate and refetch candidates to remove deleted candidate from the list
            queryClient.invalidateQueries({ queryKey: ["candidates", jobId] });
        },
        onError: (error: ApiError) => {
            toaster.create({
                title: "Error",
                description: `Failed to delete candidate: ${error.message}`,
                type: "error",
            });
        },
    });

    const sendEmailMutation = useMutation({
        mutationFn: (candidateId: string) => HrService.sendApprovalEmail({ candidateId }),
        onSuccess: () => {
            toaster.create({
                title: "Success",
                description: "Email sent successfully",
                type: "success",
            });
            setIsEmailModalOpen(false);
            setSelectedCandidate(null);
        },
        onError: (error: any) => {
            console.error("Email sending error:", error);
            let errorMessage = "Failed to send email";
            if (error.body?.detail) {
                errorMessage = error.body.detail;
            } else if (error.message) {
                errorMessage = `Failed to send email: ${error.message}`;
            }
            toaster.create({
                title: "Error",
                description: errorMessage,
                type: "error",
            });
        },
    });

    const approveCandidateMutation = useMutation({
        mutationFn: (candidateId: string) => HrService.approveCandidateStatus({ candidateId }),
        onSuccess: () => {
            toaster.create({
                title: "Success",
                description: "Candidate status approved successfully",
                type: "success",
            });
            // Invalidate and refetch candidates to show updated approval status
            queryClient.invalidateQueries({ queryKey: ["candidates", jobId] });
        },
        onError: (error: any) => {
            console.error("Approval error:", error);
            let errorMessage = "Failed to approve candidate status";
            if (error.body?.detail) {
                errorMessage = error.body.detail;
            } else if (error.message) {
                errorMessage = `Failed to approve: ${error.message}`;
            }
            toaster.create({
                title: "Error",
                description: errorMessage,
                type: "error",
            });
        },
    });

    const scheduleInterviewMutation = useMutation({
        mutationFn: (data: any) => InterviewsService.scheduleInterview({ requestBody: data }),
        onSuccess: () => {
            toaster.create({
                title: "Success",
                description: "Interview scheduled successfully",
                type: "success",
            });
            setIsScheduleModalOpen(false);
            setSelectedCandidate(null);
            setScheduleForm({
                scheduled_date: "",
                interview_mode: "in_person",
                interview_type: "initial",
                location: "",
                duration: 60,
                notes: "",
            });
            // No refetch needed - interview scheduling doesn't affect candidates list
            // This prevents the blank page issue
        },
        onError: (error: any) => {
            console.error("Interview scheduling error:", error);
            let errorMessage = "Failed to schedule interview";
            if (error.body?.detail) {
                errorMessage = error.body.detail;
            } else if (error.message) {
                errorMessage = `Failed to schedule interview: ${error.message}`;
            }
            toaster.create({
                title: "Error",
                description: errorMessage,
                type: "error",
            });
        },
    });

    // Helper functions
    const handleEditCandidate = (candidate: Candidate) => {
        setSelectedCandidate(candidate);
        setEditForm({
            name: candidate.name,
            email: candidate.email,
            phone_number: candidate.phone_number || "",
            status: candidate.status || "applied",
        });
        setIsEditModalOpen(true);
    };

    const handleDeleteCandidate = (candidate: Candidate) => {
        setSelectedCandidate(candidate);
        setIsDeleteModalOpen(true);
    };

    const handleEmailCandidate = (candidate: Candidate) => {
        setSelectedCandidate(candidate);
        setIsEmailModalOpen(true);
    }; const handleScheduleInterview = (candidate: Candidate) => {
        setSelectedCandidate(candidate);
        setIsScheduleModalOpen(true);
    };

    const handleApproveCandidate = (candidate: Candidate) => {
        if (candidate.id) {
            approveCandidateMutation.mutate(candidate.id);
        }
    };

    const getStatusColor = (status: string) => {
        const statusOption = statusOptions.find(option => option.value === status);
        return statusOption?.color || "gray";
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const handleSubmitEdit = () => {
        if (!selectedCandidate) return;
        updateCandidateMutation.mutate({
            id: selectedCandidate.id!,
            data: editForm,
        });
    };

    const handleSubmitSchedule = (e?: React.FormEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        if (!selectedCandidate) return;

        // Validate required fields
        if (!scheduleForm.scheduled_date) {
            toaster.create({
                title: "Error",
                description: "Please select a date and time for the interview",
                type: "error",
            });
            return;
        } try {
            const interviewData = {
                candidate_id: selectedCandidate.id!,
                scheduled_date: scheduleForm.scheduled_date, // Fixed: Use scheduled_date instead of start_time
                interview_mode: scheduleForm.interview_mode as any,
                interview_type: scheduleForm.interview_type as any,
                location: scheduleForm.location,
                duration: scheduleForm.duration,
                notes: scheduleForm.notes,
                interview_status: "scheduled",
                interview_round: 1,
                invitation_sent: false,
                is_approved: false,
                hr_id: user?.id,
            } as InterviewCreate;

            console.log("Submitting interview data:", interviewData);
            scheduleInterviewMutation.mutate(interviewData);
        } catch (error) {
            console.error("Error preparing interview data:", error);
            toaster.create({
                title: "Error",
                description: "Failed to prepare interview data",
                type: "error",
            });
        }
    };

    if (isLoading) {
        return (
            <Flex justify="center" align="center" height="400px">
                <Spinner size="xl" />
            </Flex>
        );
    }

    if (error) {
        return (
            <Flex justify="center" align="center" height="400px">
                <Text color="red.500" textAlign="center">
                    Error loading candidates: {error instanceof ApiError ? error.message : "Unknown error"}
                </Text>
            </Flex>
        );
    }

    return (
        <Box p={6}>
            <Card.Root variant="outline">
                <Card.Header>
                    <Flex justify="space-between" align="center">
                        <Heading size="lg">Candidate Management</Heading>
                        <Badge colorScheme="blue" fontSize="md" px={3} py={1}>
                            {filteredCandidates.length} Candidates
                        </Badge>
                    </Flex>
                </Card.Header>
                <Card.Body>
                    {/* Search and Filter Section */}
                    <VStack gap={4} align="stretch" mb={6}>
                        <Flex gap={4} wrap="wrap">
                            <Box flex="1" minW="300px">
                                <InputGroup startElement={<FiSearch />}>
                                    <Input
                                        placeholder="Search by name or email..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </InputGroup>
                            </Box>
                            <Box minW="200px">
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "8px 12px",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: "6px",
                                        fontSize: "14px",
                                    }}
                                >
                                    <option value="all">All Statuses</option>
                                    {statusOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </Box>
                        </Flex>
                    </VStack>

                    {/* Candidates Table */}
                    <Box overflow="auto">
                        <Table.Root size={{ base: "sm", md: "md" }}>
                            <Table.Header>
                                <Table.Row>
                                    <Table.ColumnHeader>Candidate</Table.ColumnHeader>
                                    <Table.ColumnHeader>Contact</Table.ColumnHeader>
                                    <Table.ColumnHeader>Status</Table.ColumnHeader>
                                    <Table.ColumnHeader>Applied Date</Table.ColumnHeader>
                                    <Table.ColumnHeader>Actions</Table.ColumnHeader>
                                </Table.Row>
                            </Table.Header>
                            <Table.Body>
                                {filteredCandidates.map((candidate) => (
                                    <Table.Row key={candidate.id}>
                                        <Table.Cell>
                                            <HStack gap={3}>
                                                <Box
                                                    w={10}
                                                    h={10}
                                                    borderRadius="full"
                                                    bg="blue.100"
                                                    display="flex"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                >
                                                    <FiUser color="blue" />
                                                </Box>
                                                <Box>
                                                    <Text fontWeight="medium">{candidate.name}</Text>
                                                    <Text fontSize="sm" color="gray.600">
                                                        ID: {candidate.id?.slice(0, 8)}...
                                                    </Text>
                                                </Box>
                                            </HStack>
                                        </Table.Cell>
                                        <Table.Cell>
                                            <VStack align="start" gap={1}>
                                                <Text fontSize="sm">{candidate.email}</Text>
                                                <Text fontSize="sm" color="gray.600">
                                                    {candidate.phone_number || "No phone"}
                                                </Text>
                                            </VStack>
                                        </Table.Cell>                                        <Table.Cell>
                                            <VStack align="start" gap={1}>
                                                <Badge colorScheme={getStatusColor(candidate.status || "applied")}>
                                                    {statusOptions.find(s => s.value === candidate.status)?.label || candidate.status}
                                                </Badge>
                                                {/* Show approval status for hired/rejected candidates */}
                                                {(candidate.status === "hired" || candidate.status === "rejected") && (
                                                    <Badge
                                                        size="sm"
                                                        colorScheme={candidate.is_approved ? "green" : "orange"}
                                                        variant="outline"
                                                    >
                                                        {candidate.is_approved ? "✓ Approved" : "⏳ Pending Approval"}
                                                    </Badge>
                                                )}
                                            </VStack>
                                        </Table.Cell>
                                        <Table.Cell>
                                            <Text fontSize="sm">
                                                {candidate.applied_at ? formatDate(candidate.applied_at) : "N/A"}
                                            </Text>
                                        </Table.Cell>                                        <Table.Cell>
                                            <HStack gap={2}>
                                                <IconButton
                                                    aria-label="Edit candidate"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleEditCandidate(candidate)}
                                                >
                                                    <FiEdit />
                                                </IconButton>
                                                <IconButton
                                                    aria-label="Send email"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleEmailCandidate(candidate)}
                                                >
                                                    <FiMail />
                                                </IconButton>
                                                <IconButton
                                                    aria-label="Schedule interview"
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => handleScheduleInterview(candidate)}
                                                >
                                                    <FiCalendar />
                                                </IconButton>
                                                {/* Approval button - only for super users and specific statuses */}
                                                {user?.is_superuser &&
                                                    (candidate.status === "hired" || candidate.status === "rejected") &&
                                                    !candidate.is_approved && (
                                                        <IconButton
                                                            aria-label="Approve candidate status"
                                                            size="sm"
                                                            variant="ghost"
                                                            colorScheme="green"
                                                            onClick={() => handleApproveCandidate(candidate)}
                                                            loading={approveCandidateMutation.isPending}
                                                        >
                                                            <FiShield />
                                                        </IconButton>
                                                    )}
                                                <IconButton
                                                    aria-label="Delete candidate"
                                                    size="sm"
                                                    variant="ghost"
                                                    colorScheme="red"
                                                    onClick={() => handleDeleteCandidate(candidate)}
                                                >
                                                    <FiTrash2 />
                                                </IconButton>
                                            </HStack>
                                        </Table.Cell>
                                    </Table.Row>
                                ))}
                            </Table.Body>
                        </Table.Root>

                        {filteredCandidates.length === 0 && (
                            <Flex justify="center" align="center" py={12}>
                                <VStack gap={4}>
                                    <Text fontSize="lg" color="gray.500">No candidates found</Text>
                                    <Text fontSize="sm" color="gray.400">
                                        {searchTerm || statusFilter !== "all"
                                            ? "Try adjusting your search or filter criteria"
                                            : "No candidates have applied for this job yet"
                                        }
                                    </Text>
                                </VStack>
                            </Flex>
                        )}
                    </Box>
                </Card.Body>
            </Card.Root>

            {/* Edit Candidate Modal */}
            <DialogRoot open={isEditModalOpen} onOpenChange={() => setIsEditModalOpen(false)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Candidate</DialogTitle>
                    </DialogHeader>
                    <DialogCloseTrigger />
                    <DialogBody py={6}>
                        <Stack gap={4}>
                            <Field label="Name">
                                <Input
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                />
                            </Field>
                            <Field label="Email">
                                <Input
                                    type="email"
                                    value={editForm.email}
                                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                />
                            </Field>
                            <Field label="Phone Number">
                                <Input
                                    value={editForm.phone_number}
                                    onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                                />
                            </Field>
                            <Field label="Status">
                                <select
                                    value={editForm.status}
                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                                    style={{
                                        width: "100%",
                                        padding: "8px 12px",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: "6px",
                                        fontSize: "14px",
                                    }}
                                >
                                    {statusOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        </Stack>
                    </DialogBody>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            colorScheme="blue"
                            onClick={handleSubmitEdit}
                            loading={updateCandidateMutation.isPending}
                        >
                            Save Changes
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </DialogRoot>

            {/* Delete Candidate Modal */}
            <DialogRoot open={isDeleteModalOpen} onOpenChange={() => setIsDeleteModalOpen(false)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Candidate</DialogTitle>
                    </DialogHeader>
                    <DialogCloseTrigger />
                    <DialogBody py={6}>
                        <Text>
                            Are you sure you want to delete candidate "{selectedCandidate?.name}"?
                            This action cannot be undone and will remove all associated data including interviews.
                        </Text>
                    </DialogBody>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            colorScheme="red"
                            onClick={() => selectedCandidate && deleteCandidateMutation.mutate(selectedCandidate.id!)}
                            loading={deleteCandidateMutation.isPending}
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </DialogRoot>

            {/* Email Modal */}
            <DialogRoot open={isEmailModalOpen} onOpenChange={() => setIsEmailModalOpen(false)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Send Approval Email</DialogTitle>
                    </DialogHeader>
                    <DialogCloseTrigger />
                    <DialogBody py={6}>
                        <Text>
                            Send approval email to "{selectedCandidate?.name}" ({selectedCandidate?.email})?
                        </Text>
                        <Text fontSize="sm" color="gray.600" mt={2}>
                            This will send an automated email based on the candidate's current status.
                        </Text>
                        <Box mt={4} p={3} bg="blue.50" borderRadius="md">
                            <Text fontSize="sm" fontWeight="medium">Requirements:</Text>
                            <Text fontSize="sm" color="gray.700">
                                • Candidate must be approved by HR director
                            </Text>
                            <Text fontSize="sm" color="gray.700">
                                • Candidate status must be "Hired" or "Rejected"
                            </Text>
                            <Text fontSize="sm" color="gray.700" mt={2}>
                                Current status: <Badge colorScheme={getStatusColor(selectedCandidate?.status || "applied")}>
                                    {statusOptions.find(s => s.value === selectedCandidate?.status)?.label || selectedCandidate?.status}
                                </Badge>
                            </Text>
                        </Box>
                    </DialogBody>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsEmailModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            colorScheme="blue"
                            onClick={() => selectedCandidate && sendEmailMutation.mutate(selectedCandidate.id!)}
                            loading={sendEmailMutation.isPending}
                        >
                            Send Email
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </DialogRoot>

            {/* Schedule Interview Modal */}
            <DialogRoot open={isScheduleModalOpen} onOpenChange={() => setIsScheduleModalOpen(false)}>
                <DialogContent maxW="md">
                    <DialogHeader>
                        <DialogTitle>Schedule Interview</DialogTitle>
                    </DialogHeader>
                    <DialogCloseTrigger />
                    <DialogBody py={6}>
                        <Stack gap={4}>
                            <Field label="Candidate">
                                <Text fontWeight="medium">{selectedCandidate?.name}</Text>
                            </Field>
                            <Field label="Date & Time">
                                <Input
                                    type="datetime-local"
                                    value={scheduleForm.scheduled_date}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_date: e.target.value })}
                                />
                            </Field>
                            <Field label="Interview Mode">
                                <select
                                    value={scheduleForm.interview_mode}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, interview_mode: e.target.value })}
                                    style={{
                                        width: "100%",
                                        padding: "8px 12px",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: "6px",
                                        fontSize: "14px",
                                    }}
                                >
                                    <option value="in_person">In Person</option>
                                    <option value="online">Online</option>
                                </select>
                            </Field>
                            <Field label="Interview Type">
                                <select
                                    value={scheduleForm.interview_type}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, interview_type: e.target.value })}
                                    style={{
                                        width: "100%",
                                        padding: "8px 12px",
                                        border: "1px solid #E2E8F0",
                                        borderRadius: "6px",
                                        fontSize: "14px",
                                    }}
                                >
                                    <option value="initial">Initial</option>
                                    <option value="technical">Technical</option>
                                    <option value="final">Final</option>
                                    <option value="other">Other</option>
                                </select>
                            </Field>
                            {scheduleForm.interview_mode === "in_person" && (
                                <Field label="Location">
                                    <Input
                                        value={scheduleForm.location}
                                        onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                                        placeholder="e.g., Main Office, Room 101"
                                    />
                                </Field>
                            )}
                            <Field label="Duration (minutes)">
                                <Input
                                    type="number"
                                    value={scheduleForm.duration}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, duration: parseInt(e.target.value) || 60 })}
                                />
                            </Field>
                            <Field label="Notes">
                                <Textarea
                                    value={scheduleForm.notes}
                                    onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })}
                                    placeholder="Additional notes for the interview..."
                                />
                            </Field>
                        </Stack>
                    </DialogBody>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setIsScheduleModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            colorScheme="blue"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSubmitSchedule();
                            }}
                            loading={scheduleInterviewMutation.isPending}
                        >
                            Schedule Interview
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </DialogRoot>
        </Box>
    );
};

export default CandidateManagementTab;
