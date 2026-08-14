import {
  LayoutDashboard,
  Tags,
  BookOpen,
  GraduationCap,
  ListTree,
  PlayCircle,
  ClipboardList,
  CreditCard,
  Users,
} from "lucide-react";

export const navSections = [
  {
    subheader: "Overview",
    items: [{ title: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    subheader: "Catalog",
    items: [
      { title: "Categories", href: "/admin/categories", icon: Tags },
      { title: "Courses", href: "/admin/courses", icon: BookOpen },
      { title: "Instructors", href: "/admin/instructors", icon: GraduationCap },
      { title: "Sections", href: "/admin/sections", icon: ListTree },
      { title: "Lessons", href: "/admin/lessons", icon: PlayCircle },
    ],
  },
  {
    subheader: "Students",
    items: [
      { title: "Users", href: "/admin/users", icon: Users },
      { title: "Enrollments", href: "/admin/enrollments", icon: ClipboardList },
      { title: "Payments", href: "/admin/payments", icon: CreditCard },
    ],
  },
];
