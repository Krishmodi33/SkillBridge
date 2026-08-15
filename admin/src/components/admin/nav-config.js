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
    items: [{ title: "Dashboard", href: "/", icon: LayoutDashboard }],
  },
  {
    subheader: "Catalog",
    items: [
      { title: "Categories", href: "/categories", icon: Tags },
      { title: "Courses", href: "/courses", icon: BookOpen },
      { title: "Instructors", href: "/instructors", icon: GraduationCap },
      { title: "Sections", href: "/sections", icon: ListTree },
      { title: "Lessons", href: "/lessons", icon: PlayCircle },
    ],
  },
  {
    subheader: "Students",
    items: [
      { title: "Users", href: "/users", icon: Users },
      { title: "Enrollments", href: "/enrollments", icon: ClipboardList },
      { title: "Payments", href: "/payments", icon: CreditCard },
    ],
  },
];
