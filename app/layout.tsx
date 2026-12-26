import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {title:"GrillMe AI — Defend your résumé",description:"Practice technical interviews grounded in your own projects."};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
