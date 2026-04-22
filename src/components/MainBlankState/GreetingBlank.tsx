import Image from "next/image";

import UploadBtn from "@/components/MainBlankState/UploadBtn";

type GreetingBlankProps = {
  instructionBody?: string;
  instructionTitle?: string;
  onUpload?: (file: File) => void;
  uploadLabel?: string;
};

export default function GreetingBlank({
  instructionBody = "For now, we only support PDFs.",
  instructionTitle = "Upload files to get started",
  onUpload,
  uploadLabel = "Upload",
}: GreetingBlankProps) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center text-white sm:px-8">
      <div className="flex w-full max-w-[49rem] flex-col items-center">
        <Image
          alt=""
          aria-hidden="true"
          className="h-auto w-[min(10rem,36vw)] sm:w-[12.9375rem]"
          height={197}
          priority
          src="/icons/ui/upload-outline.svg"
          width={207}
        />
        <div className="mt-8 flex flex-col items-center">
          <h1 className="font-mono text-[2rem] font-bold leading-[1.15] tracking-[-0.06em] text-white sm:text-[3.5rem]">
            {instructionTitle}
          </h1>
          <p className="mt-1 font-mono text-[1.5rem] font-light leading-[1.25] tracking-[-0.06em] text-white/95 sm:text-[2.25rem]">
            {instructionBody}
          </p>
        </div>
        <div className="mt-18 sm:mt-22">
          <UploadBtn label={uploadLabel} onUpload={onUpload} />
        </div>
      </div>
    </section>
  );
}
