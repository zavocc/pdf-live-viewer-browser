"use client";

import type { ChangeEvent } from "react";

type UploadBtnProps = {
  label?: string;
  onUpload?: (file: File) => void;
};

export default function UploadBtn({
  label = "Upload",
  onUpload,
}: UploadBtnProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    onUpload?.(file);
    event.target.value = "";
  }

  return (
    <div className="flex justify-center">
      <label className="cursor-pointer">
        <span className="inline-flex items-center justify-center rounded-full bg-[#163d91] px-6 py-2.5 font-mono text-[1.375rem] font-bold leading-none tracking-[-0.06em] text-white transition-transform duration-150 hover:scale-[1.02] hover:bg-[#1b4bae] sm:min-w-[12.1875rem] sm:px-8 sm:py-3.5 sm:text-[2.25rem]">
          {label}
        </span>
        <input
          accept=".pdf,application/pdf"
          className="sr-only"
          onChange={handleChange}
          type="file"
        />
      </label>
    </div>
  );
}
