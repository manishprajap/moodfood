import { StorefrontProvider } from "@/components/storefront/context";
import { Shell } from "@/components/storefront/Shell";

/** Header, footer, bag and dialogs live here, so they stay mounted while people move between pages. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <StorefrontProvider>
      <Shell>{children}</Shell>
    </StorefrontProvider>
  );
}
