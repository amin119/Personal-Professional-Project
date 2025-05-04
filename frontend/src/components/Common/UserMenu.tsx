import { Box, Flex} from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { FiLogOut, FiUser } from "react-icons/fi";

import useAuth from "@/hooks/useAuth";
import avatar from "/assets/images/avatar.png";
import { MenuContent, MenuItem, MenuRoot, MenuTrigger } from "../ui/menu";
import ButtonIcon from "../ui/buttonIcon";

const UserMenu = () => {
  const { logout } = useAuth();

  const handleLogout = async () => {
    logout();
  };

  return (
    <Flex align="center">
      <MenuRoot>
        <MenuTrigger asChild p={2}>
          <Box flex={2} display="flex" alignItems="center" gap={2}>
            <Box
              width="56px"
              height="56px"
              borderRadius="50%"
              bgImage={`url(${avatar})`}
              bgSize="cover"
              position="center"
              flexShrink={0}
            />
            <ButtonIcon
            icon="/assets/icons/arrow-down.svg"
            alt="arrow-down"
            onClick={() => {}}
          />
            
          </Box>
        </MenuTrigger>
        <MenuContent>
          <Link to="settings">
            <MenuItem
              closeOnSelect
              value="user-settings"
              gap={2}
              py={2}
              style={{ cursor: "pointer" }}
            >
              <FiUser fontSize="18px" />
              <Box flex="1">My Profile</Box>
            </MenuItem>
          </Link>

          <MenuItem
            value="logout"
            gap={2}
            py={2}
            onClick={handleLogout}
            style={{ cursor: "pointer" }}
          >
            <FiLogOut />
            Log Out
          </MenuItem>
        </MenuContent>
      </MenuRoot>
    </Flex>
  );
};

export default UserMenu;
