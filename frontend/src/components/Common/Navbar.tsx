import { Flex, Box, Input, Image } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import SearchIcon from "/assets/icons/Search.svg";

import Logo from "/assets/images/faviconOrange.png";
import HumanImage from "/assets/images/Human Innovations.png";
import ButtonIcon from "@/components/ui/buttonIcon";
import UserMenu from "./UserMenu";
import { containers } from "@/theme/containers";

function Navbar() {
  return (
    <Flex
      borderRadius="25px"
      bg="white"
      w="95%"
      h="100px"
      flexShrink={0}
      justify="space-between"
      align="center"
      px={4}
      py={2}
      position="fixed"
      top={0}
      boxShadow="md"
      marginY={4}
      marginX={8}
    >
      <Flex gap={2} align="center" flexShrink={0}>
        <Link to="/">
          <Image src={Logo} alt="Logo" flexShrink={0} p={2} />
        </Link>
        <Link to="/">
          <Image src={HumanImage} alt="Human Innovations" width="auto" flexShrink={0} p={2} />
        </Link>
      </Flex>

      <Box>
        <Flex {...containers.searchBar}>
          <Image src={SearchIcon} width={25} height={25} />
          <Input
            id="search"
            placeholder="Search"
            type="text"
            border="none"
            borderRadius="28px"
            p={4}
            _focus={{ border: "none", outline: "none" }}
          />
        </Flex>
      </Box>

      <Flex gap={2} alignItems="center">
        <Flex {...containers.iconGroup}>
          <ButtonIcon
            icon="/assets/icons/notification.svg"
            alt="notifications"
            onClick={() => {}}
            
          />
          <ButtonIcon
            icon="/assets/icons/messages.svg"
            alt="messages"
            onClick={() => {}}
           
          />
        </Flex>
        <UserMenu />
      </Flex>
    </Flex>
  );
}

export default Navbar;
