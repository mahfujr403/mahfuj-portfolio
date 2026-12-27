import { useState } from "react";
import { Check, Copy, Quote } from "lucide-react";
import { toast } from "sonner";
import citationDetails from "../../data/citation-details.json";
import { apaCitation, bibtexCitation, type CitationDetails, type CitedPaper } from "../../services/citations";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

export default function CiteDialog({ paper, large = false }: { paper: CitedPaper & { slug: string }; large?: boolean }) {
  const [copied, setCopied] = useState("");
  const details = (citationDetails as Record<string, CitationDetails>)[paper.slug];
  const formats = [
    { name: "APA", text: apaCitation(paper, details) },
    { name: "BibTeX", text: bibtexCitation(paper, details) },
  ];

  const copy = async (name: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(name);
      toast.success(`${name} citation copied`);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      toast.error("The citation could not be copied. Select the text instead.");
    }
  };

  return (
    <Dialog>
      <DialogTrigger className={`inline-flex items-center rounded-md border border-border bg-secondary text-foreground hover:bg-secondary/80 hover:border-border-active transition-colors cursor-pointer select-none ${
          large ? "gap-2 px-4 py-2 text-sm font-semibold" : "gap-1.5 px-3 py-1.5 text-xs font-medium"
        }`}
      >
        <Quote size={large ? 15 : 12} className="text-primary" aria-hidden="true" />
        <span>Cite</span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader className="text-left pr-8">
          <DialogTitle className="font-display text-base sm:text-lg">Cite this paper</DialogTitle>
          <DialogDescription className="text-xs">{paper.title}</DialogDescription>
        </DialogHeader>
        {formats.map(({ name, text }) => (
          <div key={name} className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <h3 className="text-xs font-mono text-muted-foreground">{name}</h3>
              <button
                type="button"
                onClick={() => copy(name, text)}
                className="inline-flex items-center gap-1.5 min-h-7 px-2 -mr-2 text-xs font-medium text-accent-foreground hover:underline cursor-pointer rounded-sm"
              >
                {copied === name ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                {copied === name ? "Copied" : `Copy ${name}`}
              </button>
            </div>
            <div
              className={`p-3 rounded-md bg-background border border-border text-xs text-foreground leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] ${
                name === "BibTeX" ? "font-mono" : ""
              }`}
            >
              {text}
            </div>
          </div>
        ))}
      </DialogContent>
    </Dialog>
  );
}
