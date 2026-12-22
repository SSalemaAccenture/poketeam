import { Fragment, type ReactNode } from 'react';

import type { Locale } from '@/lib/i18n/config';

type Values = Record<string, string | number>;

const PLACEHOLDER = /\{(\w+)\}/g;

/** Fills the `{placeholders}` of a translation: `format('Hi {name}', { name: 'Ash' })`. */
export function format(template: string, values: Values): string {
  return template.replace(PLACEHOLDER, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}

/**
 * Same as `format`, but placeholders can be React elements, for translations
 * with markup: `formatNodes('Hi {name}', { name: <strong>Ash</strong> })`.
 */
export function formatNodes(
  template: string,
  values: Record<string, ReactNode>
): ReactNode {
  return template.split(PLACEHOLDER).map((part, index) =>
    // `split` with a capture group puts every placeholder name at an odd index.
    index % 2 === 1 ? (
      <Fragment key={index}>{values[part] ?? `{${part}}`}</Fragment>
    ) : (
      part
    )
  );
}

export interface PluralForms {
  one: string;
  other: string;
}

/** The form matching a count, with the language's plural rules (in French, 0 and 1 are singular). */
export function pluralForm(
  locale: Locale,
  count: number,
  forms: PluralForms
): string {
  return new Intl.PluralRules(locale).select(count) === 'one'
    ? forms.one
    : forms.other;
}

/** Picks the right plural form and fills `{count}` and the other placeholders. */
export function plural(
  locale: Locale,
  count: number,
  forms: PluralForms,
  values: Values = {}
): string {
  return format(pluralForm(locale, count, forms), { count, ...values });
}

/** Joins words the way the language does: `Fire, Water and Grass` / `Feu, Eau et Plante`. */
export function formatList(locale: Locale, items: string[]): string {
  return new Intl.ListFormat(locale, {
    style: 'long',
    type: 'conjunction',
  }).format(items);
}

/** A measurement with the language's decimal separator: `6.9 kg` / `6,9 kg`. */
export function formatMeasure(
  locale: Locale,
  value: number,
  unit: 'meter' | 'kilogram'
): string {
  return new Intl.NumberFormat(locale, { style: 'unit', unit }).format(value);
}
