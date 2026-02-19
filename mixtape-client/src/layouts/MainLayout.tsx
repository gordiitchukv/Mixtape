import { Outlet } from "react-router-dom";
import HeaderMain from "../components/Header/HeaderMain";
import GlobalPlayer from "../components/Player/GlobalPlayer";

export default function MainLayout() {
  return (
    <>
      <HeaderMain />
      <div
        className="container"
        style={{ paddingTop: "2rem", paddingBottom: "5.5rem" }} // ⬅ місце під плеєр
      >
        <Outlet />
      </div>
      <GlobalPlayer /> {/* ⬅ завжди присутній */}
    </>
  );
}
