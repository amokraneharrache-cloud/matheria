import { CookiePreferencesFooter } from "@/components/legal/LegalFooterLinks";
import type { ReactNode } from "react";

export default function DesinscriptionLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <CookiePreferencesFooter />
    </>
  );
}
