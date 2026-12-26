import { roleData } from "../data/roleData";

function useRoles() {
  return {
    roles: roleData,
  };
}

export default useRoles;