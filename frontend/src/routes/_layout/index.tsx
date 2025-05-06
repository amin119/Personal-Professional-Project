import { Box, Container, Text } from "@chakra-ui/react"
import { createFileRoute } from "@tanstack/react-router"
import  TabsContainer  from "@/components/ui/tabs-container"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
})
const tabs = [
  {
    title: "Tab 1",
    component: <Text>Dolore ex esse laboris elit magna esse sunt</Text>,
  },
  {
    title: "Tab 2",
    component: (
      <Text>
        Pariatur in veniam Lorem est occaecat do magna nisi mollit ipsum sit
        adipisicing fugiat ex.
      </Text>
    ),
  },
];


function Dashboard() {
  const { user: currentUser } = useAuth()

  return (
    <>
      <Container maxW="full">
        <Box pt={12} m={4}>
          <h1 >Dashboard</h1>
          <Text fontSize="2xl" truncate maxW="sm">
            Hi, {currentUser?.full_name || currentUser?.email} 👋🏼
          </Text>
          <Text>Welcome back, nice to see you again!</Text>
          <TabsContainer tabs={tabs} />
          
                  </Box>
      </Container>
    </>
  )
}
