import { Box, Flex, Tabs } from "@chakra-ui/react";

type TabType = {
  title: string;
  component: React.ReactNode;
};

interface TabsContainerProps {
  tabs: TabType[];
  type ?: string ;
}

/**
 * @param {Array} tabs - An array of tabs: { title: string, component: React.ReactNode }
 */
const TabsContainer: React.FC<TabsContainerProps> = ({ tabs ,type= "standard" }) => {
  return (
    <Flex minH="100vh" p={0}>
      <Tabs.Root defaultValue={tabs[0].title} variant={type!="standard" ? "plain" : "line"} width="full" colorPalette={"teal"} p={0}>
        <Tabs.List gap={4} justifyItems={type!="standard" ? "left" : "right"}>
          {tabs.map((tab, index) => (
            <Tabs.Trigger
            _selected={{
              color: "teal",
              borderBottom: "2px solid",
              boxSizing: "teal"
            }}
            _hover={{ 
              color: "teal",
            }}
            key={index}
            value={tab.title}
            py={2}
            fontFamily="Inter"
            fontSize="16px"
            color="grey2"
            position="relative"
          >
            {tab.title}
          </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Box pos="relative" minH="200px" width="full">
          {tabs.map((tab, index) => (
            <Tabs.Content
              key={index}
              value={tab.title}
              position="absolute"
              inset="0"
              _open={{
                animationName: "fade-in, scale-in",
                animationDuration: "300ms",
              }}
              _closed={{
                animationName: "fade-out, scale-out",
                animationDuration: "120ms",
              }}
            >
              {tab.component}
            </Tabs.Content>
          ))}
        </Box>
      </Tabs.Root>
    </Flex>
  );
};

export default TabsContainer;
