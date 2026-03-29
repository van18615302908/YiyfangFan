"use client";

import { useState } from "react";

type Paper = { title: string; note: string; date: string };

export function PaperCarousel({ papers }: { papers: Paper[] }) {
  const [index, setIndex] = useState(0);

  if (papers.length === 0) return null;

  const prev = () => setIndex((i) => (i - 1 + papers.length) % papers.length);
  const next = () => setIndex((i) => (i + 1) % papers.length);
  const paper = papers[index];

  return (
    <div className="mt-8">
      <div className="relative rounded-2xl border border-gray-200 p-6 min-h-[160px]">
        <div className="absolute top-4 right-4 flex items-center gap-2 text-xs text-gray-400">
          <span>{index + 1} / {papers.length}</span>
        </div>
        <p className="text-xs text-gray-400 mb-2">{paper.date}</p>
        <h3 className="text-lg font-medium text-gray-900 pr-16">{paper.title}</h3>
        <p className="mt-3 text-sm leading-7 text-gray-600">{paper.note}</p>
      </div>

      {/* dots + arrows */}
      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={prev}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-900"
          aria-label="Previous"
        >
          ←
        </button>

        <div className="flex gap-1.5">
          {papers.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? "w-6 bg-gray-800" : "w-1.5 bg-gray-300"
              }`}
              aria-label={`Go to paper ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={next}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-900"
          aria-label="Next"
        >
          →
        </button>
      </div>
    </div>
  );
}
