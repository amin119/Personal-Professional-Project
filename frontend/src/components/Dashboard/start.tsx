import { Flex } from '@chakra-ui/react';
import CardBase from '../ui/card.tsx';

const Start = () => (
    <Flex p={2} display="row">
        <h2>Let's get Started ... </h2>
    <Flex mt={4} display="flex" flexWrap="wrap" wrap="wrap" gap={4}>
        <CardBase text="Brand Assets" step={1} variant="primary" />
        <CardBase text="Recruiter Details" step={2} variant="primary" />
        <CardBase text="Hiring Location" step={3} variant="primary" />
        <CardBase text="Create Function" step={4} variant="outline" />
    </Flex>
    </Flex>
);

export default Start;