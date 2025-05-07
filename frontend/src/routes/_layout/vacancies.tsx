import { createFileRoute } from "@tanstack/react-router";
import { Box, Container} from "@chakra-ui/react";
import CandidatesTab from "@/components//Vacancies/CandidatesTab";
import TabsContainer from "@/components/ui/tabs-container";

export const Route = createFileRoute("/_layout/vacancies")({
  component: Vacancies,
})
const startTabComponent = (
  <Box display="flex" flexDirection="row" justifyContent={"center"} gap={1} flexWrap="wrap">
<CandidatesTab /> 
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
             <Container maxW="full" p={1} m={0} >
                <Box pt={12} m={4}>
          <TabsContainer tabs={tabs} />
          

                  </Box>
      </Container>

    </>
  );
}
