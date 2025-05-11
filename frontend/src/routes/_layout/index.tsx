import { Box, Container, Flex} from "@chakra-ui/react"
import  TabsContainer  from "@/components/ui/tabs-container"
//import useAuth from "@/hooks/useAuth"
import { createFileRoute } from "@tanstack/react-router";
import Start from "@/components/Dashboard/start"
import TotalSummary from "@/components/Dashboard/summary"
import ActiveCampaigns from "@/components/Dashboard/active-compains"
import Calendar from "@/components/ui/calendar"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
})

const startTabComponent = (
  <Flex p={2} flex={"col"} >

  <Box p={2} flex={"row"} >
    <Start />
<TotalSummary/>
<ActiveCampaigns/>
  </Box>
  <Calendar/>
  </Flex>
);const tabs = [
  {
    title: "Overview",
    component: startTabComponent,
  },];


function Dashboard() {
  //const { user: currentUser } = useAuth()

  return (
    <>
      <Container maxW="full" p={1} m={0} >
                <Box pt={12} m={4}>
         {/* <h1 >Dashboard</h1>
          <Text fontSize="2xl" truncate maxW="sm">
            Hi, {currentUser?.full_name || currentUser?.email} 👋🏼
          </Text>
          <Text>Welcome back, nice to see you again!</Text>*/}
          
          <TabsContainer tabs={tabs} />
          
                  </Box>
      </Container>
    </>
  )
}


