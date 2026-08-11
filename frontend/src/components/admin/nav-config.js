import SpaceDashboardRoundedIcon from "@mui/icons-material/SpaceDashboardRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import ViewListRoundedIcon from "@mui/icons-material/ViewListRounded";
import PlayLessonRoundedIcon from "@mui/icons-material/PlayLessonRounded";
import AssignmentIndRoundedIcon from "@mui/icons-material/AssignmentIndRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import GroupRoundedIcon from "@mui/icons-material/GroupRounded";

export const navSections = [
  {
    subheader: "Overview",
    items: [{ title: "Dashboard", href: "/admin", icon: SpaceDashboardRoundedIcon }],
  },
  {
    subheader: "Catalog",
    items: [
      { title: "Categories", href: "/admin/categories", icon: CategoryRoundedIcon },
      { title: "Courses", href: "/admin/courses", icon: MenuBookRoundedIcon },
      { title: "Instructors", href: "/admin/instructors", icon: SchoolRoundedIcon },
      { title: "Sections", href: "/admin/sections", icon: ViewListRoundedIcon },
      { title: "Lessons", href: "/admin/lessons", icon: PlayLessonRoundedIcon },
    ],
  },
  {
    subheader: "Students",
    items: [
      { title: "Users", href: "/admin/users", icon: GroupRoundedIcon },
      { title: "Enrollments", href: "/admin/enrollments", icon: AssignmentIndRoundedIcon },
      { title: "Payments", href: "/admin/payments", icon: PaymentsRoundedIcon },
    ],
  },
];
