export function LoadingBoard() {
  return (
    <div className="grid grid-cols-8 grid-rows-8 aspect-square w-full overflow-hidden rounded-[6px] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.72)]">
      {Array.from({ length: 8 }).map((_, rowIndex) =>
        Array.from({ length: 8 }).map((_, colIndex) => (
          <div
            key={`${rowIndex}-${colIndex}`}
            className={`h-full w-full animate-pulse ${
              (rowIndex + colIndex) % 2 === 0
                ? "bg-gray-300 dark:bg-gray-500/70"
                : "bg-gray-500/80 dark:bg-gray-700"
            }`}
            style={{ animationDelay: `${(rowIndex + colIndex) * 45}ms` }}
          />
        ))
      )}
    </div>
  );
}
