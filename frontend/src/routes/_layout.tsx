import { Flex } from "@chakra-ui/react"
import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"

import Navbar from "@/components/Common/Navbar"
import MenuBar from "@/components/Common/MenuBar"
import { Box } from "@chakra-ui/react"  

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
  <Box
    position="fixed"
    top="120px"
    left="0"
    h="calc(100vh - 120px)"
    zIndex="999"
  >
    <MenuBar />
  </Box>
    </Flex>
  )
}

export default Layout
