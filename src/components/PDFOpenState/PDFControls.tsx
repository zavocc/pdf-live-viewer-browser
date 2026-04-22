import Image from "next/image";

type PDFControlsProps = {
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onPrevious?: () => void;
  previousLabel?: string;
  voiceLabel?: string;
};

function ControlButton({
  disabled = false,
  iconAlt,
  iconSrc,
  label,
  onClick,
}: {
  disabled?: boolean;
  iconAlt: string;
  iconSrc: string;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="flex h-20 w-[5.25rem] shrink-0 items-center justify-center rounded-full bg-white/[0.08] transition-colors duration-150 hover:bg-white/[0.14] focus-visible:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-white/[0.08]"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <Image alt={iconAlt} height={48} src={iconSrc} width={48} />
    </button>
  );
}

export default function PDFControls({
  canGoNext = true,
  canGoPrevious = true,
  nextLabel = "Next page",
  onNext,
  onPrevious,
  previousLabel = "Previous page",
  voiceLabel = "Voice control",
}: PDFControlsProps) {
  return (
    <div className="flex h-20 w-[18.5625rem] max-w-[calc(100vw-2rem)] items-center justify-between rounded-full bg-white/[0.12] px-0 backdrop-blur-[2px]">
      <ControlButton
        disabled={!canGoPrevious}
        iconAlt=""
        iconSrc="/icons/ui/pdfcontrols/back.svg"
        label={previousLabel}
        onClick={onPrevious}
      />
      <button
        aria-label={voiceLabel}
        className="flex h-20 w-[5.25rem] shrink-0 items-center justify-center rounded-full bg-white/[0.08] transition-colors duration-150 hover:bg-white/[0.14] focus-visible:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80"
        type="button"
      >
        <Image
          alt=""
          aria-hidden="true"
          height={48}
          src="/icons/ui/pdfcontrols/voice.svg"
          width={32}
        />
      </button>
      <ControlButton
        disabled={!canGoNext}
        iconAlt=""
        iconSrc="/icons/ui/pdfcontrols/forward.svg"
        label={nextLabel}
        onClick={onNext}
      />
    </div>
  );
}
