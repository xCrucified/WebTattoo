import { notFound } from "next/navigation";
import Main from "../components/shared/main";
import Footer from "../components/shared/footer";
import { isLocale } from "@/lib/i18n/config";
import { prisma } from "@/lib/prisma";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  if (!isLocale((await params).lang)) notFound();

  const images = await prisma.galleryImage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="relative w-full">
      <Main images={images} />

      <Footer className="z-0" />
    </div>
  );
}
