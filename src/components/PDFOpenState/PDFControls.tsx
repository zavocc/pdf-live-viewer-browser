import Image from "next/image";

type PDFControlsProps = {
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  nextLabel?: string;
  onNext?: () => void;
  onPrevious?: () => void;
  onVoiceToggle?: () => void;
  previousLabel?: string;
  voiceActive?: boolean;
  voiceBusy?: boolean;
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
  onVoiceToggle,
  previousLabel = "Previous page",
  voiceActive = false,
  voiceBusy = false,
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
        aria-pressed={voiceActive}
        aria-label={voiceLabel}
        className={`flex h-20 w-[5.25rem] shrink-0 items-center justify-center rounded-full transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 ${
          voiceActive
            ? "bg-[#163d91] shadow-[0_0_0_0.15rem_rgba(22,61,145,0.32)] hover:bg-[#1b4bae] focus-visible:bg-[#1b4bae]"
            : "bg-white/[0.08] hover:bg-white/[0.14] focus-visible:bg-white/[0.14]"
        } disabled:cursor-wait disabled:opacity-70`}
        disabled={voiceBusy}
        onClick={onVoiceToggle}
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
