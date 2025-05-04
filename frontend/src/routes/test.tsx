import { createFileRoute } from "@tanstack/react-router";
import { Box, Text } from "@chakra-ui/react";
import MenuBar from "@/components/Common/MenuBar.tsx";
import NavBar from "@/components/Common/Navbar.tsx";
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
          <Box mt={4}>
            {Array.from({ length: 40 }).map((_, i) => (
              <Text key={i}>Line {i + 1}</Text>
            ))}
          </Box>
        </Box>
      </Box>
    </>
  );
}
