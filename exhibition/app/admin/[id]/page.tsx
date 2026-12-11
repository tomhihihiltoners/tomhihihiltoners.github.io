import ArtworkEditor from "@/components/admin/artwork-editor";

type Props = { params: Promise<{ id: string }> };

export default async function EditArtworkPage({ params }: Props) {
  const { id } = await params;
  return <ArtworkEditor artworkId={id} />;
}
