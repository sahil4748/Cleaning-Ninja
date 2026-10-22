"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

type Connection = { saveData?: boolean; effectiveType?: string };
type Props = {
  desktop: string;
  mobile: string;
  poster: string;
  mobilePoster: string;
  alt: string;
  label: string;
  priority?: boolean;
  className?: string;
};
/** Optional cinema: the complete, responsive photograph is always the first render. */
export default function RestorationFilm({
  desktop,
  mobile,
  poster,
  mobilePoster,
  alt,
  label,
  priority = false,
  className = "",
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const visible = useRef(false);
  const unavailable = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);
  const play = useCallback(() => {
    const media = video.current;
    if (!media || unavailable.current) return;
    if (!media.src)
      media.src = matchMedia("(max-width: 700px)").matches ? mobile : desktop;
    void media.play().catch(() => setPlaying(false));
  }, [desktop, mobile]);
  useEffect(() => {
    const media = video.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(max-width: 700px)");
    const connection = (navigator as Navigator & { connection?: Connection })
      .connection;
    const constrained = Boolean(
      connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType || ""),
    );
    const sync = () => {
      if (
        visible.current &&
        !document.hidden &&
        !reduce.matches &&
        !constrained &&
        !userPaused.current
      )
        play();
      else media.pause();
    };
    const restorePoster = () => {
      media.pause();
      media.removeAttribute("src");
      media.load();
      setHasFrame(false);
      setPlaying(false);
    };
    const onMotionChange = () => {
      if (reduce.matches) restorePoster();
      else sync();
    };
    const onSizeChange = () => {
      // Never crop a previously loaded landscape film into the portrait slot.
      restorePoster();
      unavailable.current = false;
      setFailed(false);
      sync();
    };
    const observer = new IntersectionObserver(
      (entries) => {
        visible.current = entries[0].isIntersecting;
        sync();
      },
      { threshold: 0.2 },
    );
    observer.observe(root.current!);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", onMotionChange);
    small.addEventListener("change", onSizeChange);
    return () => {
      observer.disconnect();
      media.pause();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", onMotionChange);
      small.removeEventListener("change", onSizeChange);
    };
  }, [play]);
  function toggle() {
    const media = video.current!;
    if (media.paused) {
      userPaused.current = false;
      play();
    } else {
      userPaused.current = true;
      media.pause();
    }
  }
  return (
    <div ref={root} className={`ar-media ${className}`}>
      <picture>
        <source media="(max-width: 700px)" srcSet={mobilePoster} />
        <img
          src={poster}
          alt={alt}
          width="1920"
          height="1080"
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
        />
      </picture>
      <video
        ref={video}
        muted
        playsInline
        loop
        preload="none"
        aria-hidden="true"
        className={hasFrame && !failed ? "has-frame" : ""}
        onPlaying={() => {
          setPlaying(true);
          setHasFrame(true);
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          unavailable.current = true;
          setHasFrame(false);
          setFailed(true);
          setPlaying(false);
        }}
      />
      <button
        type="button"
        className="ar-film-control"
        disabled={failed}
        onClick={toggle}
        aria-label={
          failed
            ? `${label} unavailable`
            : `${playing ? "Pause" : "Play"} ${label}`
        }
      >
        {playing ? (
          <Pause size={14} aria-hidden />
        ) : (
          <Play size={14} aria-hidden />
        )}
        {failed ? "Film unavailable" : playing ? "Pause film" : "Play film"}
      </button>
    </div>
  );
}
