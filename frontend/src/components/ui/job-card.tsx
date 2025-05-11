import { Card, Group, Stack, Switch, Text } from "@chakra-ui/react";
import Badge from "./badge.tsx";
import ButtonIcon from "./buttonIcon.tsx";
import { FaEye } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { PiPencilSimpleLineBold } from "react-icons/pi";
// TODO : Add logic to job card buttons
interface CardProps {
  id: string;
  text: string;
  applicants: Number;
  isActive: boolean;
  onToggleActive: (jobId: string, newStatus: boolean) => void;
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green";
  type?: "standard";
}

export const JobCard: React.FC<CardProps> = ({
  id,
  text,
  applicants,
  isActive,
  onToggleActive,
  color = "ui.secondary",
  type = "standard",
}) => {
  return (
    <Stack gap="4" direction="column" wrap="wrap">
      <Card.Root
        minW={type === "standard" ? "290px" : "320px"}
        minH={type === "standard" ? "160px" : "200px"}
        flex="1 1 0"
        height="160px"
        borderRadius={type != "standard" ? "18px" : "16px"}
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
            <Switch.Root
              colorPalette="gray"
              checked={isActive} // Bind to isActive prop
              onCheckedChange={(e) => {
                // Call the callback with the job id and the new desired status
                onToggleActive(id, e.checked);
              }}>
              <Switch.HiddenInput />
              <Switch.Control />
              <Switch.Label />
            </Switch.Root>
          </Stack>
        </Card.Header>
        <Card.Body p={4}>
          <Stack direction="column">
            <Card.Title fontWeight="bold">
              {text}
            </Card.Title>
            <Card.Description>
              <Badge
                content={`${applicants} Applicants`}
                width="110px"
                variant={"pillPrimary"}
                color={color}
              />
            </Card.Description>
            <Card.Footer
              flexDirection="row"
              alignItems="left"
              p={0.5}
              marginTop={2}
            >
              {type != "standard" ? (
                < Group display="flex" alignItems="center"
                  justifyContent="space-between" width="100%">
                  <ButtonIcon icon={<BsThreeDotsVertical color="gray" size={18} />} alt="plus" size={30} radius="50%" variant="other" onClick={() => { }} />

                  <ButtonIcon icon={<FaEye color="gray" size={18} />} alt="add" size={30} radius="50%" variant="other" onClick={() => { }} />
                  <ButtonIcon icon={<PiPencilSimpleLineBold color="gray" size={20} />} alt="edit" size={30} radius="50%" variant="other" onClick={() => { }} />
                </Group>
              ) : null}

            </Card.Footer>
          </Stack>
        </Card.Body>
      </Card.Root>
    </Stack>
  );
};

export default JobCard;
