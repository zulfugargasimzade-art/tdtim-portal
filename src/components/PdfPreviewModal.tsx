"use client";

import React, { useState } from "react";
import { Download, Eye, X, FileText } from "lucide-react";

interface PdfActionButtonsProps {
  pdfUrl: string;
  title: string;
  previewLabel: string;
  downloadLabel: string;
}

export function PdfActionButtons({
  pdfUrl,
  title,
  previewLabel,
  downloadLabel,
}: PdfActionButtonsProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold transition-colors"
        >
          <Eye className="w-3.5 h-3.5 text-gold-400" />
          <span>{previewLabel}</span>
        </button>
        <a
          href={pdfUrl}
          download
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-gold-100 hover:bg-gold-200 text-navy-950 text-xs font-semibold border border-gold-200 transition-colors"
        >
          <Download className="w-3.5 h-3.5 text-gold-600" />
          <span>{downloadLabel}</span>
        </a>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-gold-500/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-navy-950 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-gold-400 shrink-0" />
                <span className="font-serif text-sm font-semibold truncate">
                  {title}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={pdfUrl}
                  download
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gold-500 text-navy-950 text-xs font-bold hover:bg-gold-400"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{downloadLabel}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg bg-navy-800 hover:bg-navy-700 text-white"
                  aria-label="Close PDF"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <iframe
              src={pdfUrl}
              title={title}
              className="w-full flex-1 bg-ivory-100"
            />
          </div>
        </div>
      )}
    </>
  );
}
