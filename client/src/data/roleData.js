export const roleData = [
  {
    id: "owner",
    value: "owner",
    name: "Owner",
    description: "Workspace ownership and full administrative control.",
    permissions: [
      "Manage workspace details",
      "Manage departments and inventory",
      "Manage all workspace members and roles",
      "Assign or manage other owners",
    ],
  },
  {
    id: "admin",
    value: "admin",
    name: "Admin",
    description: "Administrative control, with owner-level actions restricted.",
    permissions: [
      "Manage departments and inventory",
      "Add and manage regular members",
      "Manage workspace operations",
      "Cannot change or remove owners or other admins",
    ],
  },
  {
    id: "manager",
    value: "manager",
    name: "Manager",
    description: "Manage day-to-day inventory and department operations.",
    permissions: [
      "View workspace inventory",
      "Create, edit and manage stock",
      "Record stock movements",
      "Manage departments",
      "Cannot manage workspace members",
    ],
  },
  {
    id: "member",
    value: "member",
    name: "Member",
    description: "Standard workspace access.",
    permissions: [
      "View workspace inventory",
      "View stock movements",
      "Cannot manage inventory or workspace settings",
    ],
  },
];