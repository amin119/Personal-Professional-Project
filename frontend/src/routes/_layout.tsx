import { Flex, Box } from "@chakra-ui/react"
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"

import Navbar from "@/components/Common/Navbar"
import MenuBar from "@/components/Common/MenuBar"
import { isLoggedIn } from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout")({
  component: Layout,
  beforeLoad: async () => {
    if (!isLoggedIn()) {
      throw redirect({
        to: "/auth",
      })
    }
  },
})

function Layout() {
  return (
    <Flex direction="column" h="100vh">
      <Navbar />
      <Flex flex="1" mt="120px" overflow="hidden">
        <MenuBar />
        <Box
          flex="1"
          p={4}
          overflowY="auto"
          maxH="calc(100vh - 120px)"
        >
          <Outlet />
        </Box>
      </Flex>
    </Flex>
  )
}
export default Layout