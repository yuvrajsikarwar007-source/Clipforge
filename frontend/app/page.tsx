"use client";

import React from "react";
import { PersonalShortsStudio } from "../components/PersonalShortsStudio";

export default function Home() {
  return (
    <main className="w-full min-h-screen overflow-x-hidden bg-[var(--color-dominant)] text-[var(--color-secondary)] antialiased">
      <PersonalShortsStudio />
    </main>
  );
}
