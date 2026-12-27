import { sizedImage } from "../../services/images";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

/** A small picture that opens in full size. */
export default function ImageButton({ src, title, alt }: { src: string; title: string; alt: string }) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`Enlarge: ${alt}`}
        className="group block w-full overflow-hidden rounded-md border border-border hover:border-primary/50 transition-colors cursor-pointer"
      >
        <img
          src={sizedImage(src, 640)}
          alt=""
          width={640}
          height={352}
          loading="lazy"
          decoding="async"
          className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </DialogTrigger>
      <DialogContent className="max-w-5xl sm:max-w-5xl p-4 sm:p-4">
        <DialogHeader className="text-left pr-8">
          <DialogTitle className="font-display text-sm">{title}</DialogTitle>
          <DialogDescription className="sr-only">{alt}</DialogDescription>
        </DialogHeader>
        <img src={sizedImage(src, 1600)} alt={alt} className="w-full max-h-[78vh] object-contain rounded-md" />
      </DialogContent>
    </Dialog>
  );
}
