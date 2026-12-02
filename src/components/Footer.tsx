export function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)]">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-4 px-6 py-8 font-mono text-xs text-[#8A8A83] sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <p>© 2026 Felipe Madison · Brasília, DF · Sistemas para Internet (IFB)</p>
        <a
          href="#topo"
          className="inline-flex min-h-11 w-fit items-center uppercase tracking-[0.12em] text-[#A1A19B] transition-colors hover:text-[#EDEDEA]"
        >
          <span className="editorial-link">Voltar ao topo ↑</span>
        </a>
      </div>
    </footer>
  )
}
