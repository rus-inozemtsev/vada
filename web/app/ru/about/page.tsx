import { AboutPage } from "@/components/AboutPage";
import { aboutMetadata } from "@/lib/metadata";

export const generateMetadata = () => aboutMetadata("ru");

export default function Page() {
  return <AboutPage locale="ru" />;
}
