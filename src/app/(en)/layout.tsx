import { Shell, shellMetadata } from "@/views/Shell";

export { viewport } from "@/views/Shell";
export const metadata = shellMetadata("en");

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <Shell locale="en">{children}</Shell>;
}
