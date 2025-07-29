export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FCFCFD]">
      <main className="flex-1">
        <div className="container mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
