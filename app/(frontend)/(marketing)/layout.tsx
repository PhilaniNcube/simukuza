import { ReactNode, Suspense } from "react";
import { connection } from "next/server";
import Header from "./_components/header";
import Footer from "./_components/footer";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { getCurrentUser } from "@/lib/auth-server";

async function HeaderWithUser() {
  await connection();
  const user = await getCurrentUser();

  return (
    <Header
      user={
        user
          ? {
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
            }
          : null
      }
    />
  );
}

const MarketingLayout = ({ children }: { children: ReactNode }) => {
  return (
    <NuqsAdapter>
      <section>
        <Suspense fallback={<Header user={null} />}>
          <HeaderWithUser />
        </Suspense>
        {children}
        <Footer />
      </section>
    </NuqsAdapter>
  );
};
export default MarketingLayout;
