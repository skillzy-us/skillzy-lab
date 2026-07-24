import Sidebar from "./Sidebar";
import MainContent from "./MainContent";
import RightRail from "./RightRail";

export default function Dashboard() {
  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-50">
      <Sidebar />
      <MainContent />
      <RightRail />
    </div>
  );
}
