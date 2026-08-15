import Sidebar from "./Sidebar";
import MainContent from "./MainContent";
import RightRail from "./RightRail";

export default function Dashboard() {
  return (
    <div className="flex h-screen w-full bg-lab-bg font-body text-lab-ink">
      <Sidebar />
      <MainContent />
      <RightRail />
    </div>
  );
}
