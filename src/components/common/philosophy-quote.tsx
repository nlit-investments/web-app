type PhilosophyQuoteProps = {
  text: string;
  className?: string;
};

export function PhilosophyQuote({ text, className = '' }: PhilosophyQuoteProps) {
  return (
    <blockquote
      className={`relative rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-primary/5 px-6 py-5 shadow-sm ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute left-4 top-2 font-serif text-5xl leading-none text-primary/40"
      >
        “
      </span>
      <p className="relative px-3 text-base font-semibold leading-relaxed text-foreground md:text-lg">
        {text}
      </p>
      <span
        aria-hidden="true"
        className="absolute bottom-0 right-4 font-serif text-5xl leading-none text-primary/40"
      >
        ”
      </span>
    </blockquote>
  );
}
