"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

type PDFFrameProps = {
  file: File;
  label?: string;
  onDocumentLoadSuccess?: (numPages: number) => void;
  pageNumber: number;
};

export default function PDFFrame({
  file,
  label = "PDF document preview area",
  onDocumentLoadSuccess,
  pageNumber,
}: PDFFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState<number>(0);
  const [frameHeight, setFrameHeight] = useState<number>(0);
  const [pageAspectRatio, setPageAspectRatio] = useState<number>(1174 / 747);

  useEffect(() => {
    const element = frameRef.current;

    if (!element) {
      return;
    }

    const updateWidth = () => {
      setFrameWidth(element.clientWidth);
      setFrameHeight(element.clientHeight);
    };

    updateWidth();

    const resizeObserver = new ResizeObserver(() => {
      updateWidth();
    });

    resizeObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="flex h-full w-full justify-center">
      <div
        aria-label={label}
        className="flex h-full w-full max-w-[73.375rem] items-center justify-center overflow-hidden bg-transparent"
        ref={frameRef}
        role="img"
      >
        {frameWidth > 0 && frameHeight > 0 ? (
          <Document
            error={
              <p className="px-6 py-10 text-center font-mono text-base text-[#911618]">
                Failed to load PDF.
              </p>
            }
            file={file}
            loading={
              <p className="px-6 py-10 text-center font-mono text-base text-[#2d2d2d]">
                Loading PDF...
              </p>
            }
            noData={
              <p className="px-6 py-10 text-center font-mono text-base text-[#2d2d2d]">
                No PDF selected.
              </p>
            }
            onLoadSuccess={({ numPages }) => onDocumentLoadSuccess?.(numPages)}
          >
            <Page
              loading={
                <p className="px-6 py-10 text-center font-mono text-base text-[#2d2d2d]">
                  Rendering page...
                </p>
              }
              onLoadSuccess={(page) => {
                const width = page.view?.[2];
                const height = page.view?.[3];

                if (width && height) {
                  setPageAspectRatio(width / height);
                }
              }}
              pageNumber={pageNumber}
              renderAnnotationLayer={false}
              renderTextLayer={false}
              width={Math.floor(
                Math.min(
                  frameWidth,
                  Math.max(0, frameHeight - 2) * pageAspectRatio,
                ),
              )}
            />
          </Document>
        ) : null}
      </div>
    </div>
  );
}
