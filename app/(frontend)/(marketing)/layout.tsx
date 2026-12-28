import { ReactNode, Suspense } from "react";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import Footer from "./_components/footer";
import {
  DesktopAccountActions,
  DesktopAccountActionsSkeleton,
  MobileAccountActions,
  MobileAccountActionsSkeleton,
} from "./_components/header/account-actions";
import { SiteHeader } from "./_components/header/site-header";

const MarketingLayout = ({ children }: { children: ReactNode }) => {
  return (
    <NuqsAdapter>
      <div className="flex min-h-dvh flex-col">
        <SiteHeader
          desktopAccountSlot={
            <Suspense fallback={<DesktopAccountActionsSkeleton />}>
              <DesktopAccountActions />
            </Suspense>
          }
          mobileAccountSlot={
            <Suspense fallback={<MobileAccountActionsSkeleton />}>
              <MobileAccountActions />
            </Suspense>
          }
        />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </NuqsAdapter>
  );
};
export default MarketingLayout;
