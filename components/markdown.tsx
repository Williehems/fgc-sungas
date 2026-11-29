import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";

// Renders admin-authored markdown (record bodies, welcome-message text) with a
// small, reverent type scale on the Ink/Cloud palette. No @tailwindcss/typography
// dependency — this element map is the whole style surface. Each renderer takes
// only the props it uses, so nothing unknown is forwarded to the DOM.
const components: Components = {
  h1: ({ children }) => <h2 className="mt-8 font-serif text-2xl">{children}</h2>,
  h2: ({ children }) => <h2 className="mt-8 font-serif text-xl">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-6 font-serif text-lg">{children}</h3>,
  p: ({ children }) => (
    <p className="mt-4 leading-relaxed text-ink/80">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="mt-4 list-disc space-y-1 pl-5 text-ink/80">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-4 list-decimal space-y-1 pl-5 text-ink/80">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-brand-blue underline underline-offset-2"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-2 border-brand-gold/60 pl-4 italic text-ink/70">
      {children}
    </blockquote>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
  hr: () => <hr className="my-8 border-ink/10" />,
};

export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
