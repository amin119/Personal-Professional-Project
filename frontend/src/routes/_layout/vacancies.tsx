import { createFileRoute } from "@tanstack/react-router";
import { Box, Container} from "@chakra-ui/react";  
import TabsContainer from "@/components/ui/tabs-container";
import ApplicantCard from "@/components/ui/applicant-card"
import TitleCard from "@/components/ui/title-card"

export const Route = createFileRoute("/_layout/vacancies")({
  component: Vacancies,
})
const startTabComponent = (
  <Box flex={"col"} >
    <TitleCard title="Vacancies" number={15}/>
    <br />
    <ApplicantCard applicantId="1"/>
  </Box>
);const tabs = [
  {
    title: "Overview",
    component: startTabComponent,
  },];

function Vacancies() {
  return (
    <>
             <Container maxW="full" p={1} m={0} >
                <Box pt={12} m={4}>
          <TabsContainer tabs={tabs} />
          
                  </Box>
      </Container>

    </>
  );
}
