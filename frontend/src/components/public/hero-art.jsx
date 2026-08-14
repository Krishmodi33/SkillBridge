// Original flat-vector illustrations for the home hero collage -- drawn in
// our own palette rather than borrowing a course's thumbnail out of context
// or pulling in any external/stock imagery.

export function OpenBookArt(props) {
  return (
    <svg viewBox="0 0 200 200" fill="none" {...props}>
      <path
        d="M100 58c-14-10-34-14-56-12v98c22-2 42 2 56 12 14-10 34-14 56-12V46c-22-2-42 2-56 12Z"
        fill="white"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M100 58v98" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M56 68c14-4 30-3 40 4M56 86c14-4 30-3 40 4M56 104c14-4 30-3 40 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <path d="M144 68c-14-4-30-3-40 4M144 86c-14-4-30-3-40 4M144 104c-14-4-30-3-40 4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <path d="M76 40v34l10-8 10 8V40" fill="#16a34a" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayScreenArt(props) {
  return (
    <svg viewBox="0 0 200 200" fill="none" {...props}>
      <rect x="30" y="46" width="140" height="94" rx="14" fill="white" stroke="currentColor" strokeWidth="4" />
      <circle cx="100" cy="93" r="30" fill="#16a34a" stroke="currentColor" strokeWidth="4" />
      <path d="M92 79v28l24-14-24-14Z" fill="white" />
      <path d="M70 162h60" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M86 148v14M114 148v14" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
