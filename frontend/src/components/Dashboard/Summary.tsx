import { Flex, Image } from '@chakra-ui/react';
import CardBase from '../ui/card.tsx';

const TotalSummary = () => (
    <Flex p={4} direction="column">
        <h3>Total Summary</h3>
        <Flex mt={4} gap="4" flexWrap="wrap">
            <CardBase
                text="Awareness"
                bottomText="Reach"
                bottomNumber="25"
                icon={<Image src="/assets/icons/bag3.svg" alt="Bag Icon" />}
                variant="primary"
                color="ui.secondary"
            />
            <CardBase
                text="Consideration"
                bottomText="Visits"
                bottomNumber="35"
                icon={<Image src="/assets/icons/profile-2user.svg" alt="profile" />}
                variant="primary"
                color="ui.orange"
            />
            <CardBase
                text="Engagement"
                bottomText="Average time on site"
                bottomNumber="25m 3s"
                icon={<Image src="/assets/icons/clock.svg" alt="clock" />}
                variant="primary"
                color="ui.main"
            />
            <CardBase
                text="Hiring pipeline"
                bottomText="New applicants"
                bottomNumber="45"
                icon={<Image src="/assets/icons/document-text.svg" alt="document" />}
                variant="primary"
                color="ui.green"
            />
        </Flex>
    </Flex>
);

export default TotalSummary;
