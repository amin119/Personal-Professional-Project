import { Box, Flex, Text } from "@chakra-ui/react";
import FiltersSelection from "@/components/Common/FiltersSection";
import ApplicantsList from "./ApplicantsList";

export default function CandidatesTab() {
  
  return (
    <Flex display={"flex"} flexDirection="column" gap={4} p={2}>
    <Flex>
    <h3>Total Candidates</h3>
    <Box
            w="25px"
            h="25px"
            display="flex"
            alignItems="center"
            mx={6}
            justifyContent="center"
            borderRadius="7px"
            bg="rgba(217, 217, 217, 1)"
          >
            <Text fontSize="sm">
                15
            </Text>
          </Box>
          </Flex>
          <Flex >
    <FiltersSelection />
    </Flex>
    <Box flexDirection="row" p={1} display={"flex"} gap={1} flexWrap="wrap">
        <ApplicantsList title="Candidates" number={15} color="ui.secondary" />
        <ApplicantsList title="Candidates" number={15} color="ui.orange" />
        <ApplicantsList title="Candidates" number={15} color="ui.main" />
        <ApplicantsList title="Candidates" number={15} color="ui.green" />
        <ApplicantsList title="Candidates" number={15} color="ui.primary" />
    </Box>
    </Flex>
  );
}
