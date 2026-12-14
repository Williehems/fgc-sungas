"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export function AudioPlayer({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  const t = useTranslations("audio");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onWaiting = () => setIsLoading(true);
    const onPlaying = () => setIsLoading(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch((err) => {
        console.error("Audio playback error:", err);
      });
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const time = Number(e.target.value);
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const skip = (delta: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const target = Math.max(0, Math.min(duration || 0, audio.currentTime + delta));
    audio.currentTime = target;
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={`rounded-2xl border border-ink/10 bg-cloud/80 p-4 shadow-sm backdrop-blur transition-all duration-200 ${className}`}
    >
      <audio ref={audioRef} src={src} preload="none" />

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {/* Rewind 10s */}
            <button
              type="button"
              onClick={() => skip(-10)}
              aria-label={t("rewind")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink/70 transition hover:bg-white hover:text-ink hover:shadow-sm active:scale-95"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
              </svg>
            </button>

            {/* Main Play/Pause Button (44px touch target) */}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? t("pause") : t("play")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-red text-white shadow-md shadow-brand-red/25 transition hover:bg-accent-dark active:scale-95"
            >
              {isLoading ? (
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : isPlaying ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <rect x="6" y="4" width="4" height="16" rx="1.5" />
                  <rect x="14" y="4" width="4" height="16" rx="1.5" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="translate-x-0.5" aria-hidden>
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              )}
            </button>

            {/* Skip 10s */}
            <button
              type="button"
              onClick={() => skip(10)}
              aria-label={t("forward")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink/70 transition hover:bg-white hover:text-ink hover:shadow-sm active:scale-95"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M13 17l5-5-5-5M6 17l5-5-5-5" />
              </svg>
            </button>
          </div>

          {/* Time display */}
          <div className="text-xs font-semibold tabular-nums text-ink/70">
            <span>{formatTime(currentTime)}</span>
            <span className="mx-1 text-ink/30">/</span>
            <span>{formatTime(duration)}</span>
          </div>

          {/* Download button for low-bandwidth mobile members */}
          <a
            href={src}
            download
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("download")}
            title={t("downloadHint")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/10 bg-white px-2.5 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink sm:px-3"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            {/* Shown on every breakpoint: this is the one feature built for
                low-bandwidth mobile members, so it shouldn't hide on the
                device it's for. */}
            <span>{t("save")}</span>
          </a>
        </div>

        {/* Progress scrub bar */}
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            disabled={!duration}
            aria-label={t("progress")}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-ink/15 accent-brand-red transition-all focus:outline-none"
            style={{
              background: `linear-gradient(to right, #EE3B41 0%, #EE3B41 ${progressPercent}%, rgba(28, 43, 58, 0.15) ${progressPercent}%, rgba(28, 43, 58, 0.15) 100%)`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
