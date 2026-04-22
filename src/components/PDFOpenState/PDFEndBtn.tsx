type PDFEndBtnProps = {
  onClick?: () => void;
};

export default function PDFEndBtn({ onClick }: PDFEndBtnProps) {
  return (
    <button
      className="inline-flex min-w-[9.5rem] items-center justify-center rounded-full bg-[#911618] px-6 py-3 font-mono text-[1.375rem] font-bold leading-none tracking-[-0.06em] text-white transition-colors duration-150 hover:bg-[#af1b1e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/80 sm:min-w-[11.875rem] sm:px-8 sm:py-3.5 sm:text-[2.25rem]"
      onClick={onClick}
      type="button"
    >
      End
    </button>
  );
}
