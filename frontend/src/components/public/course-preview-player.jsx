import VideoEmbed from "./video-embed";

export default function CoursePreviewPlayer({ previewVideoUrl, thumbnail, title }) {
  return (
    <VideoEmbed
      url={previewVideoUrl}
      poster={thumbnail}
      title={`${title} preview`}
      className="rounded-xl border border-border"
    />
  );
}
