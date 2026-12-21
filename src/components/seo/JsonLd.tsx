// Strukturirani podaci za pretraživače (zadatak 36). „<“ se menja da tekst iz baze ne bi mogao da zatvori script tag.
export function JsonLd({ podaci }: { podaci: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", ...podaci }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
