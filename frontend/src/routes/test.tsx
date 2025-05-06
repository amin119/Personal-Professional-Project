import { createFileRoute } from "@tanstack/react-router";
import { Box} from "@chakra-ui/react";  
import MenuBar from "@/components/Common/MenuBar.tsx";
import NavBar from "@/components/Common/Navbar.tsx";
import Start from "@/components/Dashboard/start"
import TabsContainer from "@/components/ui/tabs-container";
import TotalSummary from "@/components/Dashboard/summary"
import ActiveCampaigns from "@/components/Dashboard/active-compains"

{/*This page is created for testing components */}
export const Route = createFileRoute("/test")({
  component: TestPage,
});
const startTabComponent = (
  <Box p={4} flex={"row"} >
    <Start />
<TotalSummary/>
<ActiveCampaigns/>
  </Box>
);const tabs = [
  {
    title: "Overview",
    component: startTabComponent,
  },];

function TestPage() {
  return (
    <>
      <NavBar />

      <Box display="flex" pt="120px">
        <Box
          position="fixed"
          top="120px"
          left="0"
          h="calc(100vh - 120px)"
          zIndex="999"
        >
        <MenuBar />
        </Box>
        <Box
          ml="250px"
          p={8}
          flex="1"
          overflowY="auto"
          h="calc(100vh - 120px)"
        >
        <h1>Test Page</h1>
        <TabsContainer tabs={tabs} />
      </Box>
      </Box>
    </>
  );
}
