import { BookOpen } from "lucide-react";
import Image from "next/image";

/** Branches on the URL shape: a YouTube-style /embed/ link gets an
 * <iframe>, a direct .mp4 gets a native <video>, anything else (or
 * nothing) falls back to a thumbnail or a plain placeholder icon. Shared by
 * the course hero preview and the per-lesson inline player so both render
 * video the same way. */
export default function VideoEmbed({ url, poster, title, className = "", autoPlay = false }) {
  const isEmbed = url?.includes("/embed/");
  const isVideoFile = url && !isEmbed;

  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-muted ${className}`}>
      {isEmbed ? (
        <iframe
          src={autoPlay ? `${url}${url.includes("?") ? "&" : "?"}autoplay=1` : url}
          title={title ? `${title} video` : "Video"}
          className="absolute inset-0 size-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : isVideoFile ? (
        <video
          src={url}
          poster={poster || undefined}
          controls
          autoPlay={autoPlay}
          className="absolute inset-0 size-full object-cover"
        />
      ) : poster ? (
        <Image src={poster} alt={title || ""} fill className="object-cover" sizes="(min-width: 1024px) 640px, 100vw" />
      ) : (
        <BookOpen className="absolute inset-0 m-auto size-10 text-muted-foreground" />
      )}
    </div>
  );
}
