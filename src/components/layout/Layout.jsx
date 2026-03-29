import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import { devicesAPI } from "../../api/services";
import { useLocation } from "react-router-dom";

const PAGE_TITLES = {
  "/": "Dashboard Overview",
  "/students": "Students",
  "/teachers": "Teachers",
  "/academic": "Academic Structure",
  "/courses": "Subjects & Courses",
  "/classrooms": "Classrooms & Beacons",
  "/devices": "Device Approvals",
  "/reports": "Attendance Reports",
  "/letters": "Letters & Notices",
};

export default function Layout() {
  const location = useLocation();
  const [pendingCount, setPendingCount] = useState(0);
  const title = PAGE_TITLES[location.pathname] || "AttendX Admin";

  useEffect(() => {
    devicesAPI.getPending()
      .then((res) => {
        const data = res.data?.data || [];
        setPendingCount(Array.isArray(data) ? data.length : 0);
      })
      .catch(() => {});
  }, [location.pathname]);

  return (
    <div className="layout">
      <Sidebar pendingCount={pendingCount} />
      <div className="main-area">
        <div className="topbar">
          <div className="topbar-title">{title}</div>
          <div className="topbar-right">
            <span className="topbar-session">Session: 2024–25</span>
          </div>
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
