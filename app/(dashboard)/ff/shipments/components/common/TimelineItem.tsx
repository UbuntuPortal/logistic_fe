"use client";

interface TimelineItemProps {
  title: string;
  time: string;
  active?: boolean;
  hasAction?: boolean;
  isLast?: boolean;
  onActionClick?: () => void;
}

export function TimelineItem({
  title,
  time,
  active = false,
  hasAction = false,
  isLast = false,
  onActionClick,
}: TimelineItemProps) {
  return (
    <div className={`flex gap-4 pb-8 ${isLast ? "" : ""}`}>
      <div className="relative">
        <div
          className={`h-6 w-6 rounded-full ${
            active ? "bg-[#8bc5e3]" : "bg-[#e1e5ea]"
          } relative z-10 flex items-center justify-center`}
        >
          {active && <div className="h-2 w-2 rounded-full bg-white"></div>}
        </div>
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium text-[#1e1e1e]">{title}</div>
        <div className="text-xs text-[#969ba0]">{time}</div>
        {hasAction && (
          <div className="mt-2">
            <button
              className="text-xs text-[#2d9cdb] hover:underline"
              onClick={onActionClick}
            >
              View Quote Details
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
