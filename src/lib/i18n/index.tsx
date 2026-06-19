import React, { useMemo, type ReactNode } from 'react';
import { en } from './en';

// Single-language (English) copy store. Screens read strings via useI18n().t so
// copy stays centralized in en.ts; values may contain {placeholders}.
export type TKey = keyof typeof en;
export type Dict = Record<TKey, string>;
export type TParams = Record<string, string | number>;

function interpolate(template: string, params?: TParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match,
  );
}

function translate(key: TKey, params?: TParams): string {
  return interpolate(en[key] ?? key, params);
}

type I18nState = {
  t: (key: TKey, params?: TParams) => string;
};

const value: I18nState = { t: translate };

export function I18nProvider({ children }: { children: ReactNode }) {
  // No locale state to manage; kept as a provider so the API is stable if
  // multi-language support is reintroduced later.
  return <>{children}</>;
}

export function useI18n(): I18nState {
  return useMemo(() => value, []);
}
