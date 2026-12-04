import { NotFoundContent } from "@/components/ui/not-found-content";
import { HeroBackdrop } from "@/features/hero/hero-backdrop";

export default function FrontendNotFound() {
  return (
    <div className="relative">
      <HeroBackdrop />
      <NotFoundContent />
    </div>
  );
}
