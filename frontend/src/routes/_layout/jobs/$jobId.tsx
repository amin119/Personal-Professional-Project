import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { JobService, JobRead } from "@/client";
import {
    Box,
    Heading,
    Text,
    Spinner,
    Flex,
    VStack,
    Card,
    CardBody,
    CardHeader,
    Button,
    Tag,
    Tabs,
} from "@chakra-ui/react";
import { IoArrowBack } from "react-icons/io5";
import CandidatesTab from "@/components/Vacancies/CandidatesTab"; // Import CandidatesTab
import CandidateManagementTab from "@/components/Vacancies/CandidateManagementTab"; // Import CandidateManagementTab

export const Route = createFileRoute("/_layout/jobs/$jobId")({
    component: JobDetailsPage,
});

interface JobDetailsTabProps {
    job: JobRead;
}

function JobDetailsTab({ job }: JobDetailsTabProps) {
    return (
        <Card.Root variant="outline">
            <CardHeader>
                <Flex justifyContent="space-between" alignItems="flex-start">
                    <Heading size={{ base: "md", md: "lg" }}>{job.title}</Heading>
                    <Tag.Root size="sm" colorScheme={job.is_active ? "green" : "red"} minWidth="fit-content">
                        {job.is_active ? "Active" : "Inactive"}
                    </Tag.Root>
                </Flex>
                <Text fontSize="sm" color="gray.500" mt={1}>Posted on: {new Date(job.created_at || Date.now()).toLocaleDateString()}</Text>
            </CardHeader>
            <CardBody>
                <Text color="gray.700" mb={2}><strong>Company:</strong> {job.company_name || "N/A"}</Text>
                <Text color="gray.700" mb={4}><strong>Location:</strong> {job.location || "N/A"}</Text>
                <Heading size="sm" mb={2} color="gray.700">Job Description</Heading>
                <Text whiteSpace="pre-wrap" p={2} bg="gray.50" borderRadius="md">{job.description || "No description provided."}</Text>
                {job.application_deadline && (
                    <Text mt={4} fontStyle="italic" color="gray.600">
                        Application Deadline: {new Date(job.application_deadline).toLocaleDateString()}
                    </Text>
                )}
            </CardBody>
        </Card.Root>
    );
}

interface PipelineTabProps {
    jobId: string;
}

function PipelineTab({ jobId }: PipelineTabProps) {
    return (
        <Box pt={4}>
            <CandidatesTab jobId={jobId} />
        </Box>
    );
}

interface CandidateManagementTabProps {
    jobId: string;
}

function CandidateManagementTabComponent({ jobId }: CandidateManagementTabProps) {
    return (
        <Box pt={4}>
            <CandidateManagementTab jobId={jobId} />
        </Box>
    );
}

function JobDetailsPage() {
    const { jobId } = Route.useParams();
    const navigate = useNavigate();

    const {
        data: job,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["jobDetails", jobId],
        queryFn: () => JobService.readJobById({ id: jobId }),
        enabled: !!jobId,
    });

    if (isLoading) {
        return (
            <Flex justifyContent="center" alignItems="center" height="calc(100vh - 200px)">
                <Spinner size="xl" />
            </Flex>
        );
    }

    if (error) {
        return (
            <Flex justifyContent="center" alignItems="center" height="calc(100vh - 200px)">
                <Text color="red.500">
                    Error loading job details: {error instanceof Error ? error.message : "Unknown error"}
                </Text>
            </Flex>
        );
    }

    if (!job) {
        return (
            <Flex justifyContent="center" alignItems="center" height="calc(100vh - 200px)">
                <Text>Job not found.</Text>
            </Flex>
        );
    }

    return (
        <Box p={{ base: 4, md: 8 }}>
            <Button
                onClick={() => navigate({ to: "/vacancies" })}
                mb={6}
                variant="outline"
            >
                <IoArrowBack size={20} />
                Back to Jobs
            </Button>

            <VStack gap={6} align="stretch">                <Tabs.Root defaultValue="details">
                <Tabs.List>
                    <Tabs.Trigger value="details">Job Details</Tabs.Trigger>
                    <Tabs.Trigger value="pipeline">Pipeline</Tabs.Trigger>
                    <Tabs.Trigger value="candidates">Candidate Management</Tabs.Trigger>
                </Tabs.List>
                <Tabs.Content value="details">
                    <JobDetailsTab job={job} />
                </Tabs.Content>
                <Tabs.Content value="pipeline">
                    <PipelineTab jobId={jobId} />
                </Tabs.Content>
                <Tabs.Content value="candidates">
                    <CandidateManagementTabComponent jobId={jobId} />
                </Tabs.Content>
            </Tabs.Root>
            </VStack>
        </Box>
    );
}
