// Shared CRUD metadata for every writable Django resource surfaced in the
// admin area. Safe to import from both Server Components (pages fetch
// options/rows with it) and Client Components (forms render fields from it)
// -- it holds no next/headers or fetch calls, just plain data + helpers.
//
// `fields` describes the *write* shape of each resource (mirrors the
// backend's ...WriteSerializer). Field types:
//   text | textarea | number | url | email | boolean | select | file
// `fk` on a select field names another key in RESOURCES whose rows supply
// the option list (id -> label), passed in by the page as `fkOptions`.

export const RESOURCES = {
  categories: {
    key: "categories",
    label: "Categories",
    singular: "Category",
    apiBase: "/api/catalog/categories/",
    rowKey: (row) => row.slug,
    optionLabel: (row) => row.name,
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      {
        name: "icon",
        label: "Icon",
        type: "text",
        helperText: "Icon name used by the public frontend.",
      },
      { name: "image", label: "Image", type: "file" },
      { name: "is_active", label: "Active", type: "boolean", default: true },
    ],
  },

  instructors: {
    key: "instructors",
    label: "Instructors",
    singular: "Instructor",
    apiBase: "/api/instructors/instructors/",
    rowKey: (row) => row.slug,
    optionLabel: (row) => row.full_name,
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "headline", label: "Headline", type: "text" },
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "avatar", label: "Avatar", type: "file" },
      {
        name: "expertise",
        label: "Expertise",
        type: "text",
        helperText: "Comma separated, e.g. 'Python, Django'.",
      },
      { name: "years_of_experience", label: "Years of experience", type: "number", default: 0 },
      { name: "website_url", label: "Website URL", type: "url" },
      { name: "linkedin_url", label: "LinkedIn URL", type: "url" },
      { name: "twitter_url", label: "Twitter URL", type: "url" },
      {
        name: "user",
        label: "Linked user ID",
        type: "number",
        helperText: "Optional -- only if this instructor also has a login.",
      },
      { name: "is_active", label: "Active", type: "boolean", default: true },
    ],
  },

  courses: {
    key: "courses",
    label: "Courses",
    singular: "Course",
    apiBase: "/api/catalog/courses/",
    rowKey: (row) => row.slug,
    optionLabel: (row) => row.title,
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "select", fk: "categories", required: true },
      { name: "instructor", label: "Instructor", type: "select", fk: "instructors", required: true },
      { name: "short_description", label: "Short description", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea", required: true },
      { name: "syllabus", label: "Syllabus", type: "textarea" },
      { name: "requirements", label: "Requirements", type: "textarea" },
      { name: "what_you_will_learn", label: "What you'll learn", type: "textarea" },
      { name: "thumbnail", label: "Thumbnail", type: "file" },
      { name: "preview_video_url", label: "Preview video URL", type: "url" },
      { name: "price", label: "Price", type: "number", required: true },
      { name: "discount_price", label: "Discount price", type: "number" },
      {
        name: "level",
        label: "Level",
        type: "select",
        choices: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
        default: "BEGINNER",
      },
      { name: "language", label: "Language", type: "text", default: "English" },
      { name: "duration_minutes", label: "Duration (minutes)", type: "number", default: 0 },
      {
        name: "status",
        label: "Status",
        type: "select",
        choices: ["DRAFT", "PUBLISHED", "ARCHIVED"],
        default: "DRAFT",
      },
      { name: "is_featured", label: "Featured", type: "boolean" },
    ],
  },

  sections: {
    key: "sections",
    label: "Sections",
    singular: "Section",
    apiBase: "/api/coursecontent/sections/",
    rowKey: (row) => row.id,
    optionLabel: (row) => row.title,
    fields: [
      { name: "course", label: "Course", type: "select", fk: "courses", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "order", label: "Order", type: "number", default: 0 },
    ],
  },

  lessons: {
    key: "lessons",
    label: "Lessons",
    singular: "Lesson",
    apiBase: "/api/coursecontent/lessons/",
    rowKey: (row) => row.id,
    optionLabel: (row) => row.title,
    fields: [
      { name: "section", label: "Section", type: "select", fk: "sections", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      {
        name: "content_type",
        label: "Content type",
        type: "select",
        choices: ["VIDEO", "ARTICLE", "PDF", "QUIZ"],
        default: "VIDEO",
      },
      { name: "video_url", label: "Video URL", type: "url" },
      { name: "article_content", label: "Article content", type: "textarea" },
      { name: "attachment", label: "Attachment", type: "file" },
      { name: "duration_seconds", label: "Duration (seconds)", type: "number", default: 0 },
      { name: "is_preview", label: "Free preview", type: "boolean" },
      { name: "order", label: "Order", type: "number", default: 0 },
    ],
  },
};

export function hasFileField(resource) {
  return resource.fields.some((f) => f.type === "file");
}

export function detailPath(resource, row) {
  return `${resource.apiBase}${resource.rowKey(row)}/`;
}

// FK fields on the backend (course, category, instructor, section, ...) are
// plain PrimaryKeyRelatedFields -- they always take the row's numeric `id`,
// even for resources (categories/instructors/courses) that are otherwise
// looked up by slug in their own list/detail URLs.
export function toOptions(rows, resource) {
  return (rows ?? []).map((row) => ({
    value: row.id,
    label: resource.optionLabel(row),
  }));
}
