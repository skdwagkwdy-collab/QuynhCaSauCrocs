import { site } from "@/config/site";
import { ContactButtons } from "./ContactButtons";

export function SiteFooter() {
  return (
    <footer className="mt-14 md:mt-20 md:border-t md:border-line">
      <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-md">
          <p className="text-lg font-bold text-moss">{site.name}</p>
          <p className="mt-1 text-muted">{site.description}</p>
        </div>
        <div className="md:w-96 md:shrink-0">
          <ContactButtons />
        </div>
      </div>
    </footer>
  );
}
