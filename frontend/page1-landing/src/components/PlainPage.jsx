import { useApiData } from "../lib/useApiData";

// A page of plain text: the terms and the privacy page.
export default function PlainPage({ title, updated, sections }) {
  const { data } = useApiData("/api/config");
  return (
    <div className="shell pb-12 pt-10 sm:pt-14">
      <h1 className="heading">{title}</h1>
      <p className="mt-4 text-lg text-ink/65">Last changed {updated}</p>
      <div className="mt-10 max-w-[68ch] space-y-10 text-lg leading-relaxed">
        {sections.map(([heading, ...paragraphs]) => (
          <section key={heading}>
            <h2 className="subheading">{heading}</h2>
            {paragraphs.map((text) => <p key={text} className="mt-3">{text}</p>)}
          </section>
        ))}
        {data?.contactEmail && (
          <section>
            <h2 className="subheading">Contact</h2>
            <p className="mt-3">Write to <a href={"mailto:" + data.contactEmail} className="text-link break-words">{data.contactEmail}</a>.</p>
          </section>
        )}
      </div>
    </div>
  );
}
