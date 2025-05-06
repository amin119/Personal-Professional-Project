import { Box, Flex, Link, Text } from "@chakra-ui/react";
import JobCard from "../ui/job-card";
const cardData = [
  {
    text: "Frontend Developer",
    applicants: 24,
  },
  {
    text: "Backend Developer",
    applicants: 36,
  },
  {
    text: "UX Designer",
    applicants: 15,
  },

];

const colors: Array<"ui.secondary" | "ui.orange" | "ui.main" | "ui.green"> = ["ui.secondary", "ui.orange", "ui.main", "ui.green"];

const ActiveCampaigns = () => {
  return (
    <Box p={4}>
      <Flex justifyContent="space-between" alignItems="center" mb={4} marginRight={10}>
        <Text fontSize="xl" fontWeight="bold">
          Active Campaigns
        </Text>
        <Link fontSize="md" color="ui.primary" fontWeight="medium" href="#" _hover={{ textDecoration: "underline" }} marginRight={16}>
          See all →
        </Link>
      </Flex>

      <Flex gap={4} wrap="wrap" alignItems={"center"}>
        {cardData.map((card, index) => (
          <JobCard
            key={index}
            text={card.text}
            applicants={card.applicants}
            color={colors[index]}
          />
        ))}
      </Flex>
    </Box>
  );
};

export default ActiveCampaigns;
