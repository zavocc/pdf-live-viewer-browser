"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import GreetingBlank from "@/components/MainBlankState/GreetingBlank";
import styles from "@/components/MainBlankState/background.module.css";
import PDFControls from "@/components/PDFOpenState/PDFControls";
import PDFEndBtn from "@/components/PDFOpenState/PDFEndBtn";
import TitleComponent from "@/components/TitleComponent";
import { useGeminiLivePdfSession } from "@/lib/llm/gemini-live/useGeminiLivePdfSession";

const PDFFrame = dynamic(() => import("@/components/PDFOpenState/PDFFrame"), {
  loading: () => (
    <div className="w-full max-w-[73.375rem]">
      <div className="flex min-h-[24rem] w-full items-center justify-center bg-[#e5e5e5] shadow-[0_18px_48px_rgba(0,0,0,0.2)]">
        <p className="px-6 py-10 text-center font-mono text-base text-[#2d2d2d]">
          Preparing viewer...
        </p>
      </div>
    </div>
  ),
  ssr: false,
});

export default function PDFViewerPage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const { isVoiceActive, isVoiceBusy, stopVoiceSession, toggleVoiceSession } =
    useGeminiLivePdfSession({
      currentPage,
      file: pdfFile,
      goToPage: setCurrentPage,
      pageCount,
    });

  const isPdfOpen = pdfFile !== null;

  function handleUpload(file: File) {
    void stopVoiceSession();
    setPdfFile(file);
    setCurrentPage(1);
    setPageCount(0);
  }

  function handleEnd() {
    void stopVoiceSession();
    setPdfFile(null);
    setCurrentPage(1);
    setPageCount(0);
  }

  function handleDocumentLoadSuccess(numPages: number) {
    setPageCount(numPages);
    setCurrentPage((previousPage) => Math.min(previousPage, numPages));
  }

  function handlePreviousPage() {
    setCurrentPage((previousPage) => Math.max(previousPage - 1, 1));
  }

  function handleNextPage() {
    setCurrentPage((previousPage) =>
      pageCount > 0 ? Math.min(previousPage + 1, pageCount) : previousPage,
    );
  }

  return (
    <main className={`${styles.blankCanvas} flex h-dvh w-full overflow-hidden`}>
      <div className="flex h-dvh w-full flex-col overflow-hidden px-4 pb-5 sm:px-8">
        {isPdfOpen ? (
          <>
            <div className="relative shrink-0 w-full">
              <TitleComponent currentFileName={pdfFile.name} />
              <div className="absolute right-0 top-4 hidden sm:block">
                <PDFEndBtn onClick={handleEnd} />
              </div>
            </div>
            <div className="mt-4 flex shrink-0 justify-center sm:hidden">
              <PDFEndBtn onClick={handleEnd} />
            </div>
            <section className="relative flex min-h-0 flex-1 items-center justify-center pb-28 pt-6 sm:pb-32 sm:pt-4">
              <PDFFrame
                file={pdfFile}
                onDocumentLoadSuccess={handleDocumentLoadSuccess}
                pageNumber={currentPage}
              />
            </section>
            <div className="pointer-events-none fixed inset-x-0 bottom-5 z-10 flex justify-center px-4 sm:bottom-7">
              <div className="pointer-events-auto">
                <PDFControls
                  canGoNext={pageCount > 0 && currentPage < pageCount}
                  canGoPrevious={currentPage > 1}
                  onNext={handleNextPage}
                  onPrevious={handlePreviousPage}
                  onVoiceToggle={() => {
                    void toggleVoiceSession();
                  }}
                  voiceActive={isVoiceActive}
                  voiceBusy={isVoiceBusy}
                  voiceLabel={
                    isVoiceActive ? "Stop voice session" : "Start voice session"
                  }
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <TitleComponent />
            <GreetingBlank onUpload={handleUpload} />
          </>
        )}
      </div>
    </main>
  );
}
