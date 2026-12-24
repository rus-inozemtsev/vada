import { AboutPage } from "@/components/AboutPage";
import { aboutMetadata } from "@/lib/metadata";

export const generateMetadata = () => aboutMetadata("en");

export default function Page() {
  return <AboutPage locale="en" />;
}
