"use client";

import { useAtlas } from "@/components/roots/atlas/state";
import { chime } from "@/components/roots/home/sound";

/**
 * Sound for the visit — off unless the visitor turns it on (and remembered on this device if they do). Only
 * the small synthesised sounds of the house: a bell, a lid, a door, oil, a pour, rain. No music, no voices.
 */
export function SoundToggle({ className }: { className?: string }) {
  const a = useAtlas();
  return (
    <button
      type="button"
      className={`sound-toggle${className ? ` ${className}` : ""}`}
      aria-pressed={a.audio}
      aria-label="Sound"
      title={a.audio ? "Sound is on" : "Sound is off"}
      onClick={() => {
        const on = !a.audio;
        a.setAudio(on);
        if (on) chime("bell");
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z" />
        {a.audio ? <path className="sound-waves" d="M15.2 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4" /> : <path className="sound-off" d="M15.5 9.5l5 5M20.5 9.5l-5 5" />}
      </svg>
      <span className="sound-label" aria-hidden>
        {a.audio ? "Sound on" : "Sound off"}
      </span>
    </button>
  );
}
