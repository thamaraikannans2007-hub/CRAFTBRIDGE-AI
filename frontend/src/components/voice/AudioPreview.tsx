interface AudioPreviewProps {
  src: string;
  duration: number;
  onDuration: (duration: number) => void;
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export function AudioPreview({ src, duration, onDuration }: AudioPreviewProps) {
  return (
    <div className="mt-4 rounded-xl bg-surface p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold text-on-surface-variant">Recording preview</label>
        {duration > 0 && <span className="text-xs tabular-nums text-on-surface-variant">{formatDuration(duration)}</span>}
      </div>
      <audio controls preload="metadata" src={src} className="w-full" aria-label="Preview recorded audio" onLoadedMetadata={(event) => onDuration(event.currentTarget.duration)} />
    </div>
  );
}
