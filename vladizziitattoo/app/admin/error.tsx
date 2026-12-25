"use client";

import { ErrorView } from "../components/shared/error-view";

const text = {
  title: "Something went wrong",
  text: "Sorry, this page couldn't load. Please try again in a moment.",
  retry: "Try again",
  home: "Back to the website",
};

export default function AdminError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <ErrorView error={error} onRetry={retry} text={text} homeHref="/" />;
}
