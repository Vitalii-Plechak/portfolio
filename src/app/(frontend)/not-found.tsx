import { NotFoundContent } from "@/components/ui/not-found-content";
import { HeroBackdrop } from "@/features/hero/hero-backdrop";
import { HomePalette } from "@/features/home-palette/home-palette";

export default function FrontendNotFound() {
  return (
    <div className="relative">
      <HomePalette />
      <HeroBackdrop />
      <NotFoundContent />
    </div>
  );
}
