import type { Metadata } from "next";
import { DonationCertificatePage } from "@/components/campaigns/donation-certificate-page";

export const metadata: Metadata = {
  title: "Certificado de donación · Renova",
  robots: { index: false },
};

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DonationCertificatePage donationId={id} />;
}
