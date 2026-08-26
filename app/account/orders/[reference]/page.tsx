import { redirect } from "next/navigation";

export default async function AccountOrderTrackingPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  redirect(`/tracking?ref=${encodeURIComponent(reference)}`);
}
