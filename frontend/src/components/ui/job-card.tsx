import { Card, Group, Stack, Switch, Text } from "@chakra-ui/react";
import Badge from "./badge.tsx";
import ButtonIcon from "./buttonIcon.tsx";
import { FaEye } from "react-icons/fa";
import { PiPencilSimpleLineBold } from "react-icons/pi";
import { FiTrash2 } from "react-icons/fi";
// TODO : Add logic to job card buttons
interface CardProps {
  id: string;
  text: string;
  applicants: number;
  isActive: boolean;
  onToggleActive: (jobId: string, newStatus: boolean) => void;
  color?: "ui.secondary" | "ui.main" | "ui.orange" | "ui.green";
  type?: "standard" | "large";
  onViewDetails?: (jobId: string) => void;
  onEdit?: (jobId: string) => void;
  onDelete?: (jobId: string) => void;
}

export const JobCard: React.FC<CardProps> = ({
  id,
  text,
  applicants,
  isActive,
  onToggleActive,
  color = "ui.secondary",
  type = "standard",
  onViewDetails,
  onEdit,
  onDelete,
}) => {
  return (
    <Card.Root
      w="100%"
      minH={type === "standard" ? "160px" : "200px"}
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
            checked={isActive}
            onCheckedChange={(e) => {
              onToggleActive(id, e.checked);
            }}>
            <Switch.HiddenInput />
            <Switch.Control />
            <Switch.Label />
          </Switch.Root>
        </Stack>
      </Card.Header>      <Card.Body p={4} pb={2}>
        <Stack direction="column" h="100%">
          <Card.Title
            fontWeight="bold"
            overflow="hidden"
            textOverflow="ellipsis"
            whiteSpace="nowrap"
            title={text} // Show full title on hover
            maxWidth="100%" // Ensure the title does not exceed its container's width
          >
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
        </Stack>
      </Card.Body>
      <Card.Footer
        flexDirection="row"
        p={3}
        pt={0}
        justifyContent="flex-end"
        borderTop="none"
      >
        <Group display="flex" alignItems="center" justifyContent="flex-end" gap={1}>
          {onViewDetails && <ButtonIcon icon={<FaEye color="gray" size={16} />} alt="View Details" size={32} radius="50%" variant="standard" onClick={() => onViewDetails(id)} />}
          {onEdit && <ButtonIcon icon={<PiPencilSimpleLineBold color="gray" size={16} />} alt="Edit Job" size={32} radius="50%" variant="standard" onClick={() => onEdit(id)} />}
          {onDelete && <ButtonIcon icon={<FiTrash2 color="red" size={16} />} alt="Delete Job" size={32} radius="50%" variant="standard" onClick={() => onDelete(id)} />}
        </Group>
      </Card.Footer>
    </Card.Root>
  );
};

export default JobCard;
