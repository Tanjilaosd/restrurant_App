// কাস্টমারদের সব পেজের কমন লেআউট (route group "(site)" — URL-এ "(site)" দেখায় না)।
// এখানে শুধু সাধারণ নেভবার থাকে। অ্যাডমিন পেজগুলোর নিজের আলাদা layout আছে।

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
