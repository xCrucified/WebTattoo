"use client";

import { ErrorView } from "../components/shared/error-view";
import { useI18n } from "@/lib/i18n/provider";

export default function SiteError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const { t, href } = useI18n();
  return <ErrorView error={error} onRetry={retry} text={t.error} homeHref={href("/")} />;
}
