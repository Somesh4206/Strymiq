import { StrymiqApp } from "@/components/app/StrymiqApp";

/**
 * Strymiq is a single-page experience served from the root route.
 * All "pages" are hash routes (#/browse, #/show/82, ...) handled by
 * the client-side router inside StrymiqApp — URLs stay shareable.
 */
export default function Home() {
  return <StrymiqApp />;
}
