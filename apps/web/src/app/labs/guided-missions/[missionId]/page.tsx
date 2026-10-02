import GuidedMission from "@/components/GuidedMission";

export default async function GuidedMissionPage({
  params,
}: {
  params: Promise<{ missionId: string }>;
}) {
  const { missionId } = await params;
  return <GuidedMission missionId={missionId} />;
}
