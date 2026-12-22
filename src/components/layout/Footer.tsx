import { formatNodes } from '@/lib/i18n/format';
import { getDictionary } from '@/lib/i18n/server';

export async function Footer() {
  const t = await getDictionary();

  return (
    <footer className="border-border bg-secondary/60 border-t">
      <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-6 text-sm sm:px-6">
        <p>
          {formatNodes(t.layout.footer.credits, {
            pokeapi: (
              <a
                href="https://pokeapi.co"
                className="text-foreground hover:text-primary font-medium underline underline-offset-4"
              >
                PokéAPI
              </a>
            ),
          })}
        </p>
        <p className="text-xs">{t.layout.footer.trademark}</p>
      </div>
    </footer>
  );
}
