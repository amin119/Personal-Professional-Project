import { createFileRoute } from "@tanstack/react-router";
import { Box, Flex, Text } from "@chakra-ui/react";
import MenuBar from "@/components/Common/MenuBar.tsx";
import NavBar from "@/components/Common/Navbar.tsx";
import  CardBase from "@/components/ui/card.tsx";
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
          <Text fontSize="2xl">Test Page</Text>
        {/*This is for testing */}
          <Flex mt={4} display="flex" gap="4" flexWrap="wrap">
          <CardBase
  text="Brand Assets"
  step={1}
  variant="primary"
/>

<CardBase
  text="Brand Assets"
  step={2}
  variant="outline"
/>
          </Flex>
        </Box>
      </Box>
    </>
  );
}
