import { notFound } from 'next/navigation';

/** Any unknown URL inside a language shows that language's 404 page. */
export default function CatchAllPage() {
  notFound();
}
