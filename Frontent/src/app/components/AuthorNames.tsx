import { ownerIndex } from "../../services/authors";

/** The authors in the published order, with the owner of this site in bold. */
export default function AuthorNames({ authors }: { authors: string[] }) {
  const owner = ownerIndex(authors);
  return authors.map((author, index) => (
    <span key={index}>
      {index > 0 && ", "}
      {index === owner ? <strong className="font-semibold text-foreground">{author}</strong> : author}
    </span>
  ));
}
