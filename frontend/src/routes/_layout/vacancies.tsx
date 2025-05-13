import { createFileRoute } from "@tanstack/react-router";
import { Box, Flex } from "@chakra-ui/react";
import CandidatesTab from "@/components//Vacancies/CandidatesTab";
import TabsContainer from "@/components/ui/tabs-container";
import RecruiterSpace from "@/components/Vacancies/RecruiterSpace";

const tabs2 = [
  {
    title: "Recruiter Space",
    component: <RecruiterSpace />,
  },
  {
    title: "Pipeline",
    component: <Box display="flex" flexDirection="column" gap={4} p={2}>
      <CandidatesTab />
    </Box>
  },
];

export const Route = createFileRoute("/_layout/vacancies")({
  component: Vacancies,
})
const startTabComponent = (

  <Box display="flex" flexDirection="column" w="100%" h="100%">
    <TabsContainer type="included" tabs={tabs2} />
  </Box>

);
const tabs = [
  {
    title: "Candidates",
    component: startTabComponent,
  },];

function Vacancies() {
  return (
    <>
      <Flex direction="column" w="100vw" h="100vh" p={0} m={0}>
        <Box flex="1" pt={12} m={4} w="100%" h="100%">
          <TabsContainer tabs={tabs} />
        </Box>
      </Flex>


    </>
  );
}
