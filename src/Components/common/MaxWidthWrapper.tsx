import { cn } from "@/lib/utils";

export default function MaxWidthWrapper({
  children,
  className,
}: Readonly<{
  children: React.ReactNode;
  className?: string;
}>) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-6xl px-5 md:px-10",
        className
      )}
    >
      {children}
    </div>
  );
}
