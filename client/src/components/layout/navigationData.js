
import {
  LayoutDashboard,
  Boxes,
  ArrowLeftRight,
  Building2,
  Users,
  ShieldCheck,
  Settings,
  HelpCircle,
} from "lucide-react";

export const navigationGroups = [
  {
    title: "Workspace",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, to: "/app" },
      { label: "Inventory", icon: Boxes, to: "/app/inventory" },
      {
        label: "Stock Movements",
        icon: ArrowLeftRight,
        to: "/app/stock-movements",
      },
    ],
  },
  {
    title: "Organization",
    items: [
      { label: "Departments", icon: Building2, to: "/app/departments" },
      { label: "Members & Access", icon: Users, to: "/app/members" },
      {
        label: "Roles & Permissions",
        icon: ShieldCheck,
        to: "/app/roles",
      },
    ],
  },
  {
    title: "Preferences",
    items: [
      { label: "Settings", icon: Settings, to: "/app/settings" },
      {
        label: "Help & Support",
        icon: HelpCircle,
        to: "/app/help-support",
      },
    ],
  },
];
