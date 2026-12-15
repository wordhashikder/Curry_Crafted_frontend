"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useDataSaver, useReducedMotion } from "@/lib/use-media";
import { cx } from "./ui";

/*
 * Hero: a looping brand film of the steaming bowl.
 *
 *  - The poster (the film's first frame) is a real next/image, so it is the LCP element and the hero is complete
 *    before a single video byte arrives. A <video> with no frame yet is transparent, so the film simply takes over
 *    from the identical poster frame, with no flash and no state to miss if playback starts before hydration.
 *  - The film is encoded as a seamless loop (its last second dissolves into its first), so it plays as one
 *    continuous, non-stop animation with no visible restart.
 *  - A 1080p file is served to large screens and a 720p file to phones and tablets (chosen in script: browsers
 *    ignore the media attribute on <video><source>, which sent the 1080p file to phones).
 *  - Phones suspend and stall background video (power saving, tab switches, scroll jank), so a small watchdog
 *    restarts it whenever it should be running but isn't, and the loop is also driven by hand as a fallback.
 *  - It stays a still image for visitors who prefer reduced motion or are saving data, and it pauses while
 *    off-screen or from the visible control (WCAG 2.2.2).
 */

const POSTER = "/images/hero-poster.jpg";
const ALT = "A steaming bowl of creamy tikka curry with fresh coriander, resting on deep green velvet";

export function HeroMedia() {
  const reduced = useReducedMotion();
  const saver = useDataSaver();
  const allowed = !reduced && !saver;

  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [src, setSrc] = useState<string | null>(null);
  const running = allowed && !paused;

  // Pick the file once on the client: 1080p for large screens, 720p for phones and tablets.
  useEffect(() => {
    if (!allowed) return;
    setSrc(window.matchMedia("(min-width: 1024px)").matches ? "/videos/hero-1080.mp4" : "/videos/hero-720.mp4");
  }, [allowed]);

  // Play only while the hero is on screen.
  useEffect(() => {
    const el = stage.current;
    if (!el || !allowed) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [allowed]);

  useEffect(() => {
    const v = video.current;
    if (!v || !src) return;
    const wanted = () => running && onScreen && document.visibilityState === "visible";
    const play = () => {
      if (wanted() && v.paused) void v.play().catch(() => {});
    };

    if (!wanted()) {
      v.pause();
      return;
    }
    play();

    // Anything that pauses or ends the film while it should be playing (power saving, a tab switch, an
    // interrupted decode, a loop that did not wrap) starts it again.
    const restart = () => {
      if (!wanted()) return;
      v.currentTime = 0;
      void v.play().catch(() => {});
    };
    v.addEventListener("pause", play);
    v.addEventListener("ended", restart);
    v.addEventListener("canplay", play);
    v.addEventListener("loadeddata", play);
    document.addEventListener("visibilitychange", play);
    // Some phones only allow playback after the first touch when Low Power Mode is on.
    window.addEventListener("touchstart", play, { once: true, passive: true });
    window.addEventListener("pageshow", play);

    // Watchdog: if the playhead has not moved for ~2.5s while it should be playing, nudge it.
    let last = -1;
    let still = 0;
    const timer = window.setInterval(() => {
      if (!wanted()) {
        still = 0;
        return;
      }
      if (v.paused) return play();
      if (v.currentTime === last) {
        still += 1;
        if (still >= 2) {
          still = 0;
          if (v.readyState < 3) v.load();
          void v.play().catch(() => {});
        }
      } else {
        still = 0;
        last = v.currentTime;
      }
    }, 1250);

    return () => {
      window.clearInterval(timer);
      v.removeEventListener("pause", play);
      v.removeEventListener("ended", restart);
      v.removeEventListener("canplay", play);
      v.removeEventListener("loadeddata", play);
      document.removeEventListener("visibilitychange", play);
      window.removeEventListener("touchstart", play);
      window.removeEventListener("pageshow", play);
    };
  }, [running, onScreen, src]);

  return (
    <div ref={stage} className={cx("hero-stage", !running && "is-paused")} data-paused={!running}>
      <div className="hero-cam">
        <Image src={POSTER} alt={ALT} fill priority loading="eager" sizes="(min-width: 1024px) 100vw, 140vw" className="hero-layer" />
        {allowed && (
          <video
            ref={video}
            src={src ?? undefined}
            muted
            loop
            autoPlay
            playsInline
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
            disableRemotePlayback
            className="hero-layer"
          />
        )}
      </div>
      <div className="hero-grain" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />
      <div className="hero-scrim" aria-hidden="true" />

      {allowed && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          className="absolute right-3 top-3 z-20 inline-flex h-8 items-center gap-1.5 rounded-btn border border-cream/25 bg-forest/60 px-3 text-[0.68rem] font-semibold tracking-wide text-cream backdrop-blur transition-colors hover:bg-forest/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:bottom-24 lg:top-auto lg:right-4"
        >
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.500 2h3.200v12H3.500zM9.300 2h3.200v12H9.300z" />}
          </svg>
          {paused ? "Play motion" : "Pause motion"}
        </button>
      )}
    </div>
  );
}
