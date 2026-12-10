export function PerforatedDivider() {
  return (
    <div className="relative flex items-center my-0" aria-hidden="true">
      <span className="w-3.5 h-3.5 rounded-full bg-[#0E0D0B] border border-[#2B2822] -ml-[8px] shrink-0 z-10" />
      <div className="flex-1 border-t border-dashed border-[#2B2822]" />
      <span className="w-3.5 h-3.5 rounded-full bg-[#0E0D0B] border border-[#2B2822] -mr-[8px] shrink-0 z-10" />
    </div>
  );
}
