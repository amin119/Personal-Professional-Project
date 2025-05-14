import { Box, Flex } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import { FiLogOut, FiUser } from "react-icons/fi";

import useAuth from "@/hooks/useAuth";
import { MenuContent, MenuItem, MenuRoot, MenuTrigger } from "../ui/menu";
import ButtonIcon from "../ui/buttonIcon";

const UserMenu = () => {
  const { user, logout } = useAuth();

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
              bgSize="cover"
              bgColor={"#7DE2C9"}
              flexShrink={0}
              display="flex" // To center the text fallback
              alignItems="center" // To center the text fallback
              justifyContent="center" // To center the text fallback
              color="black" // Optional: if your avatar backgrounds are dark
              fontWeight="bold" // Optional: for better visibility of initials
              fontSize={"20px"}
            >
              {/* Display initials if no image or as a fallback concept */}
              {(user?.full_name?.charAt(0).toUpperCase() ?? user?.email?.[0].toUpperCase() ?? "N")}
            </Box>              <ButtonIcon
              icon="/assets/icons/arrow-down.svg"
              alt="arrow-down"
              onClick={() => { }}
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
