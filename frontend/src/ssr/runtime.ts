import type { DehydratedState } from "@tanstack/react-query";

/** Payload the SSR server embeds in every rendered page (window.__KBS_SSR__). */
export interface SsrPayload {
  state?: DehydratedState;
  siteUrl?: string;
  /** True on staging deployments: every page carries noindex. */
  noindexSite?: boolean;
}

declare global {
  interface Window {
    __KBS_SSR__?: SsrPayload;
  }
}

export const isBrowser = typeof window !== "undefined";

export const readSsrPayload = (): SsrPayload | undefined => (isBrowser ? window.__KBS_SSR__ : undefined);

// U+2028/U+2029 are valid in JSON but end a line inside a <script>.
const LINE_SEPARATOR = new RegExp(String.fromCharCode(0x2028), "g");
const PARAGRAPH_SEPARATOR = new RegExp(String.fromCharCode(0x2029), "g");

/** Serializes the payload for an inline <script>, safe against </script> injection. */
export const serializePayload = (payload: SsrPayload) =>
  JSON.stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(LINE_SEPARATOR, "\\u2028")
    .replace(PARAGRAPH_SEPARATOR, "\\u2029");
