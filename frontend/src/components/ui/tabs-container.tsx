import { Box, Flex, Tabs } from "@chakra-ui/react";

type TabType = {
  title: string;
  component: React.ReactNode;
};

interface TabsContainerProps {
  tabs: TabType[];
}

/**
 * @param {Array} tabs - An array of tabs: { title: string, component: React.ReactNode }
 */
const TabsContainer: React.FC<TabsContainerProps> = ({ tabs }) => {
  return (
    <Flex minH="100vh" p={4}>
      <Tabs.Root defaultValue={tabs[0].title} width="full" variant={"line"} colorPalette={"ui.secondary"}>
        <Tabs.List gap={4} >
          {tabs.map((tab, index) => (
            <Tabs.Trigger
            _selected={{
              color: "ui.secondary",
              borderBottom: "2px solid",
              boxSizing: "border-box"
            }}
            _hover={{ 
              color: "ui.secondary",
            }}
            key={index}
            value={tab.title}
            px={4}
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
