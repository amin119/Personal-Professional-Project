import { Card, Stack, Switch, Text } from "@chakra-ui/react";
import Badge from "./badge.tsx";


interface CardProps {
  text: string;
  applicants: Number;
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green";
}

export const JobCard: React.FC<CardProps> = ({
  text,
  applicants,
  color = "ui.secondary",
}) => {
  return (
    <Stack gap="4" direction="column" wrap="wrap"> 
      <Card.Root
        minW="320px"
        flex="1 1 0"
        height="160px"
        className="card-root"
      >
        <Card.Header
         flexDirection="row"
         justifyContent="space-between"
         alignItems="center"
         p={2}
         mx={2}
         marginTop={2}>
        <Text color={"ui.grey2"}>Position</Text>
        <Stack
          align="center"
          direction="row">
          <Switch.Root colorPalette="gray"
          defaultChecked
          onCheckedChange={(checked) => {
            if (!checked) {
              // TODO: Call backend API to deactivate the job
              console.log("Job deactivated"); 
            }
          }}>
            <Switch.HiddenInput />
            <Switch.Control/>
            <Switch.Label />
          </Switch.Root>
          </Stack>
        </Card.Header>
        <Card.Body p={4}>
          <Stack direction="column">
                <Card.Title  fontWeight="bold">
                  {text}
                </Card.Title>
                <Card.Footer
                  flexDirection="row"
                  alignItems="left"
                  p={0.5}
                  marginTop={2}
                >
                  <Badge
              content={`${applicants} Applicants`}
              width="110px"
              variant={"pillPrimary"}
              color={color}
            />

                </Card.Footer>
          </Stack>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default JobCard ;
