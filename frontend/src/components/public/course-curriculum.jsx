"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { FileText, HelpCircle, Lock, PlayCircle } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { lessonDuration, duration } from "@/lib/format";
import { markLessonComplete } from "@/lib/publicClient";
import { cn } from "@/lib/utils";
import VideoEmbed from "./video-embed";

const CONTENT_ICON = { VIDEO: PlayCircle, ARTICLE: FileText, PDF: FileText, QUIZ: HelpCircle };

function sectionDurationMinutes(section) {
  const totalSeconds = section.lessons.reduce((sum, l) => sum + (l.duration_seconds || 0), 0);
  return totalSeconds / 60;
}

/** `sections` here come from the enrollment-gated content endpoint
 * (coursecontent/courses/<slug>/content/), not the public course-detail
 * outline -- each lesson already carries its own `locked`/`video_url`, so
 * this component only has to react to a click, never re-derive access. */
export default function CourseCurriculum({ sections, thumbnail, enrollmentId }) {
  const [activeLessonId, setActiveLessonId] = useState(null);
  // Seeded from each lesson's server-computed is_completed, then updated
  // optimistically as the visitor opens more lessons in this session --
  // the server call happens in the background, this is what the tick and
  // progress bar actually render from.
  const [completedIds, setCompletedIds] = useState(
    () => new Set(sections.flatMap((s) => s.lessons.filter((l) => l.is_completed).map((l) => l.id)))
  );

  const allLessons = useMemo(() => sections.flatMap((s) => s.lessons), [sections]);
  const completedCount = completedIds.size;
  const totalCount = allLessons.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  function markSeen(lessonId) {
    if (!enrollmentId || completedIds.has(lessonId)) return;
    setCompletedIds((prev) => new Set(prev).add(lessonId));
    markLessonComplete(enrollmentId, lessonId).catch(() => {
      // Roll back -- the tick/progress bar shouldn't lie if this failed
      // silently in the background (network hiccup, expired session, ...).
      setCompletedIds((prev) => {
        const next = new Set(prev);
        next.delete(lessonId);
        return next;
      });
      toast.error("Couldn't save your progress for that lesson.");
    });
  }

  function handleLessonClick(lesson) {
    if (lesson.locked) {
      toast.error("Enroll in this course to unlock this lesson.");
      return;
    }
    setActiveLessonId((current) => (current === lesson.id ? null : lesson.id));
    // Marking watched on open (rather than waiting for a video's "ended"
    // event) keeps this consistent across both embed types this app
    // renders -- a YouTube-style iframe has no reliable ended event to
    // listen for without pulling in the YouTube JS API, but a native
    // <video> element does.
    markSeen(lesson.id);
  }

  return (
    <div>
      {enrollmentId && totalCount > 0 && (
        <div className="mb-4 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">Your progress</span>
            <span className="tabular text-muted-foreground">
              {completedCount}/{totalCount} lessons · {progressPercent}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <Accordion type="multiple" defaultValue={sections.map((s) => String(s.id))} className="rounded-xl border border-border bg-card px-4">
        {sections.map((section) => (
          <AccordionItem key={section.id} value={String(section.id)}>
            <AccordionTrigger>
              <div className="flex flex-col items-start gap-0.5 text-left">
                <span className="text-sm font-medium text-foreground">{section.title}</span>
                <span className="tabular text-xs text-muted-foreground">
                  {section.lessons.length} lessons · {duration(sectionDurationMinutes(section))}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-1">
                {section.lessons.map((lesson) => {
                  const Icon = CONTENT_ICON[lesson.content_type] ?? FileText;
                  const isActive = activeLessonId === lesson.id;
                  const isDone = completedIds.has(lesson.id);
                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        onClick={() => handleLessonClick(lesson)}
                        className={cn(
                          "flex w-full flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg px-2 py-2 text-left text-sm transition-colors",
                          lesson.locked ? "cursor-not-allowed" : "cursor-pointer hover:bg-muted",
                          isActive && "bg-muted"
                        )}
                      >
                        <Icon
                          className={cn("size-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground")}
                        />
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate",
                            lesson.locked ? "text-muted-foreground" : "text-foreground"
                          )}
                        >
                          {lesson.title}
                        </span>
                        {lesson.is_preview && (
                          <Badge variant="outline" className="font-normal text-muted-foreground">
                            Preview
                          </Badge>
                        )}
                        {isDone && (
                          <Badge className="animate-in zoom-in-75 bg-primary font-normal text-primary-foreground duration-200">
                            ✓ Watched
                          </Badge>
                        )}
                        {lesson.locked && <Lock className="size-3.5 shrink-0 text-muted-foreground" />}
                        <span className="tabular shrink-0 text-xs text-muted-foreground">
                          {lessonDuration(lesson.duration_seconds)}
                        </span>
                      </button>

                      {isActive && (
                        <div className="animate-in fade-in slide-in-from-top-1 mt-1 mb-2 overflow-hidden rounded-lg border border-border duration-300">
                          <VideoEmbed url={lesson.video_url} poster={thumbnail} title={lesson.title} autoPlay />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
