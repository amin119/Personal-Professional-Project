import { Box, Flex,Text } from "@chakra-ui/react";
import FiltersSelection from "@/components/Common/FiltersSection";
import ApplicantsList from "./ApplicantsList";

//TODO: Fetching Candidates from database should be implemented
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
    <FiltersSelection 
      items={[
        { title: "All Candidates", value: "All Candidates" },
        { title : "From Newest to Oldest", value: "From Newest to Oldest" },
        { title: "From Oldest to Newest", value: "From Oldest to Newest" },
        { title: "From A to Z", value: "From A to Z" },
        { title: "From Z to A", value: "From Z to A" },
        { title: "From highest rate to lowest", value: "From highest to lowest" },
        { title: "From lowest rate to highest", value: "From lowest to highest" },
    ]}
    />
    </Flex>
    <Box flexDirection="row" p={1} display={"flex"} gap={1} flexWrap="wrap" w="100%" h="100%" >
        <ApplicantsList title="New applied" number={15} color="ui.secondary" />
        <ApplicantsList title="Screening" number={15} color="ui.orange" />
        <ApplicantsList title="Interview" number={15} color="ui.main" />
        <ApplicantsList title="Tests" number={15} color="ui.green" />
        <ApplicantsList title="Hired" number={15} color="ui.primary" />
    </Box>
    </Flex>
  );
}
