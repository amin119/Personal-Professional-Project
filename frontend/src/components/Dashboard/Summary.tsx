import { Flex, Image } from "@chakra-ui/react";
import CardBase from "../ui/card.tsx";

const cardData = [
  {
    text: "Awareness",
    bottomText: "Reach",
    bottomNumber: "25",
    icon: "/assets/icons/bag3.svg",
  },
  {
    text: "Consideration",
    bottomText: "Visits",
    bottomNumber: "35",
    icon: "/assets/icons/profile-2user.svg",
  },
  {
    text: "Engagement",
    bottomText: "Average time on site",
    bottomNumber: "25m 3s",
    icon: "/assets/icons/clock.svg",
  },
  {
    text: "Hiring pipeline",
    bottomText: "New applicants",
    bottomNumber: "45",
    icon: "/assets/icons/document-text.svg",
  },
];

const colors: Array<"ui.secondary" | "ui.orange" | "ui.main" | "ui.green"> = ["ui.secondary", "ui.orange", "ui.main", "ui.green"];

const TotalSummary = () => (
  <Flex p={2} direction="column">
    <h3>Total Summary</h3>
    <Flex mt={4} gap="4" flexWrap="wrap"
  justify="center"
  align="center">
      {cardData.map((card, index) => (
        <CardBase
          key={index}
          text={card.text}
          bottomText={card.bottomText}
          bottomNumber={card.bottomNumber}
          icon={<Image src={card.icon} alt={card.text + " icon"} />}
          variant="primary"
          color={colors[index]}
        />
      ))}
    </Flex>
  </Flex>
);

export default TotalSummary;