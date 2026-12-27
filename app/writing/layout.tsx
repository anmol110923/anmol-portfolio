import PageNav from "@/components/PageNav";

export default function WritingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageNav />
      <main className="writing-page">{children}</main>
    </>
  );
}
