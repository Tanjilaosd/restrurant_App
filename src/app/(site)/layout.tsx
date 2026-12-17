// Shared layout for all customer pages (route group "(site)" — "(site)" doesn't appear in the URL).
// It holds only the regular navbar. Admin pages have their own separate layout.

import Navbar from "@/components/navbar";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <div className="flex flex-1 flex-col">{children}</div>
    </>
  );
}
