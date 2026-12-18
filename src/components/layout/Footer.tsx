export function Footer() {
  return (
    <footer className="border-border bg-secondary/60 border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-6 text-sm sm:px-6">
        <p>
          Data from{' '}
          <a
            href="https://pokeapi.co"
            className="text-foreground hover:text-primary font-medium underline underline-offset-4"
          >
            PokéAPI
          </a>
          . Built for the Accenture React Academy.
        </p>
        <p className="text-xs">
          Pokémon and Pokémon names are trademarks of Nintendo, Game Freak and
          The Pokémon Company.
        </p>
      </div>
    </footer>
  );
}
