import type { Metadata } from "next";

export const SITE_NAME = "Runeforge";

export const SITE_DESCRIPTION =
  "Practical software engineering challenges, three times a week, picked from what employers are hiring for. Build one, ship it to GitHub and share it with the community.";

export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  extra,
}: {
  title?: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  extra?: Record<string, unknown>;
}): Metadata {
  const fullTitle = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME}: engineering challenges, three times a week`;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      ...extra,
    } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}
