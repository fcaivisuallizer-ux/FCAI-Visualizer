import Logo from '../shared/layout/Logo';

const RAW_MARKS = import.meta.glob('./*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const MARKS_BY_NAME = new Map<string, string>(
  Object.entries(RAW_MARKS).map(([path, svg]) => {
    const file = path.split('/').pop() ?? '';
    return [file, svg];
  }),
);

/** Resolve a course's `mark` field (`"data-structure"` or `"src/marks/data-structure.svg"`) to raw SVG. */
function resolveCourseMarkSvg(mark?: string): string | null {
  if (!mark) return null;
  const trimmed = mark.trim();
  if (!trimmed) return null;
  const file = trimmed.split('/').pop() ?? trimmed;
  const key = file.endsWith('.svg') ? file : `${file}.svg`;
  return MARKS_BY_NAME.get(key) ?? null;
}

export interface CourseMarkProps {
  mark?: string;
  /** Accessible description of the course (never the shape). */
  alt?: string;
  className?: string;
  decorative?: boolean;
}

/**
 * Inline course mark loaded from `src/marks/<course-id>.svg`.
 * Falls back to the site monogram (`Logo`) when `mark` is missing or unknown.
 */
export default function CourseMark({
  mark,
  alt = '',
  className = 'size-6',
  decorative = false,
}: CourseMarkProps) {
  const rawSvg = resolveCourseMarkSvg(mark);

  if (!rawSvg) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center [&>svg]:size-full ${className}`}
        role={decorative ? undefined : 'img'}
        aria-label={decorative ? undefined : alt || undefined}
        aria-hidden={decorative ? 'true' : undefined}
      >
        <Logo className="size-full" />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center [&>svg]:size-full ${className}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : alt || undefined}
      aria-hidden={decorative ? 'true' : undefined}
      dangerouslySetInnerHTML={{ __html: rawSvg }}
    />
  );
}
