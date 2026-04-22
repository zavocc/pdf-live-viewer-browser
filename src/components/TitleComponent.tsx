type TitleComponentProps = {
  currentFileName?: string | null;
};

const DEFAULT_TITLE = "Browser Presentation Tool";

export default function TitleComponent({
  currentFileName,
}: TitleComponentProps) {
  const title = currentFileName?.trim() || DEFAULT_TITLE;

  return (
    <header className="flex w-full justify-center pt-4 sm:pt-6">
      <div className="flex w-full max-w-[38.375rem] items-center justify-center rounded-full bg-white/12 px-6 py-4 shadow-[0_18px_48px_rgba(0,0,0,0.26)] backdrop-blur-[2px] sm:px-8 sm:py-5">
        <p
          className="max-w-full truncate text-center font-mono text-[1.375rem] font-bold leading-none tracking-[-0.06em] text-white sm:text-[2.25rem]"
          title={title}
        >
          {title}
        </p>
      </div>
    </header>
  );
}
