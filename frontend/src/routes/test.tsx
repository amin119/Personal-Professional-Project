import { createFileRoute } from "@tanstack/react-router";
import { Box, Flex, Image } from "@chakra-ui/react";  // Import Image
import MenuBar from "@/components/Common/MenuBar.tsx";
import NavBar from "@/components/Common/Navbar.tsx";
import CardBase from "@/components/ui/card.tsx";
import Start from "@/components/Dashboard/start"
{/*This page is created for testing components */}
export const Route = createFileRoute("/test")({
  component: TestPage,
});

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
        <Start/>
        <Flex paddingTop="2">
        <CardBase
              text="Awareness"
              icon={<Image src="assets/icons/bag3.svg" alt="Bag Icon" boxSize="20px" />}
              variant="primary"
              bottomText="Reach"
              bottomNumber="25"
            />
            </Flex>
      </Box>
      </Box>
    </>
  );
}
