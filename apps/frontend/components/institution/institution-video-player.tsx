"use client";

import { useRef, useState } from "react";
import {
  RiFullscreenLine,
  RiPauseFill,
  RiPlayFill,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { cx } from "@/utils/cx";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function InstitutionVideoPlayer({
  src,
  title,
  completed,
  onCompleted,
}: {
  src: string;
  title: string;
  completed: boolean;
  onCompleted: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const maxWatchedRef = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const seekTo = (nextTime: number) => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(duration) || duration <= 0) return;
    const limit = completed ? duration : maxWatchedRef.current;
    video.currentTime = Math.min(Math.max(nextTime, 0), limit);
  };

  const enterFullscreen = () => {
    const frame = frameRef.current;
    if (!frame) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.requestFullscreen();
  };

  return (
    <div
      ref={frameRef}
      className="w-full min-w-0 max-w-full overflow-hidden rounded-3xl border border-border-button-default bg-background-secondary-default"
    >
      <div className="relative aspect-video bg-background-tertiary-default">
        <video
          ref={videoRef}
          key={`${src}-${title}`}
          src={src}
          playsInline
          preload="metadata"
          aria-label={title}
          className="size-full max-w-full object-cover"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(event) => {
            setDuration(event.currentTarget.duration);
          }}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            setCurrentTime(video.currentTime);
            if (video.currentTime > maxWatchedRef.current) {
              maxWatchedRef.current = video.currentTime;
            }
          }}
          onSeeking={(event) => {
            if (completed) return;
            const video = event.currentTarget;
            if (video.currentTime > maxWatchedRef.current + 0.35) {
              video.currentTime = maxWatchedRef.current;
            }
          }}
          onEnded={() => {
            setPlaying(false);
            onCompleted();
          }}
        />
        {!playing ? (
          <button
            type="button"
            onClick={togglePlayback}
            aria-label={`Reproducir ${title}`}
            className={cx(
              "absolute inset-0 flex items-center justify-center",
              "bg-background-full/35 outline-none",
              "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-inset",
            )}
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-background-primary-default text-text-primary shadow-card">
              <RiPlayFill className="size-7" aria-hidden />
            </span>
          </button>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="small"
            iconOnly
            leadingIcon={playing ? RiPauseFill : RiPlayFill}
            aria-label={playing ? "Pausar" : "Reproducir"}
            onClick={togglePlayback}
          />
          <Button
            variant="secondary"
            size="small"
            iconOnly
            leadingIcon={RiFullscreenLine}
            aria-label="Pantalla completa"
            onClick={enterFullscreen}
          />
        </div>
        <label className="flex min-w-0 flex-1 items-center gap-3">
          <span className="sr-only">Progreso del video</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(currentTime, duration || 0)}
            onChange={(event) => seekTo(Number(event.target.value))}
            className="h-1.5 w-full cursor-pointer accent-accent-600"
          />
          <span className="shrink-0 text-caption-1-medium text-text-secondary tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </label>
      </div>
    </div>
  );
}
