import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Component as FeaturesCard } from "@/components/ui/features-card";
import { ArrowLeft, Layers } from "lucide-react";

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
      <Navbar />

      <main className="flex-1 w-full pb-16">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>
          <span className="text-xs font-mono text-zinc-500">
            Sistem Mimarisi & Bileşenler (Slide 14-16)
          </span>
        </div>

        {/* Bento Grid Architecture Component */}
        <FeaturesCard />
      </main>

      <footer className="w-full border-t border-zinc-900 bg-black py-4 px-4 md:px-8 text-center text-xs text-zinc-500">
        <span>İlanKontrol — Software Engineering | Beyza Nur Kurt · Merve Erkan · Beyzanur Özkan · Cihan Karagöz</span>
      </footer>
    </div>
  );
}
