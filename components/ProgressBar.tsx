export function ProgressBar({ value }: { value: number }) {
  const safe = Math.max(0, Math.min(100, value));
  return (
    <div className="h-3 rounded-full bg-slate-100">
      <div className="h-3 rounded-full bg-blue-600" style={{ width: `${safe}%` }} />
    </div>
  );
}
