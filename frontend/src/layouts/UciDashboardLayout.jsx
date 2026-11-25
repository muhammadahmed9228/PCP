import { useDispatch } from "react-redux";
import { useEffect } from "react";
import { logoutUser } from "../features/auth/store/authSlice";
import { bootstrapContext, clearContext } from "../features/context/store/contextSlice";
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import CampaignListPage from "../features/campaigns/pages/CampaignListPage";
import CampaignHistoryPage from "../features/campaigns/pages/CampaignHistoryPage";
import AicManagementPage from "../features/aics/pages/AicManagementPage";
import AreaManagementPage from "../features/areas/pages/AreaManagementPage"
import AmpReviewPage from "../features/amp/pages/AmpReviewPage";
import UcmpPage from "../features/ucmp/pages/UcmpPage"
import CampaignActivationPage from "../features/campaigns/pages/CampaignActivationPage";
import Form2BPage from "../features/form2b/pages/Form2BPage";
import ProfilePage from "../features/profile/pages/ProfilePage";
import DashboardHeader from "../components/layouts/DashboardHeader";
import ScrollToTopButton from "../components/shared/ScrollToTopButton";
import { useTranslation } from "react-i18next";
import "../i18n/i18n";
import LangToggle from "../i18n/LangToggle";

const SidebarIcon = ({ name }) => {
  const paths = {
    campaigns: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
    manageAics: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0M14 17a4 4 0 0 1 6.5 2" /></>,
    manageAreas: <><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></>,
    ucmp: <><path d="M6 3h9l3 3v15H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
    ampReviewNav: <><path d="M5 4h14v16H5z" /><path d="m8 12 2.5 2.5L16 9M8 7h8M8 17h5" /></>,
    campaignActivation: <><path d="M13 3 6 13h5l-1 8 7-10h-5l1-8Z" /></>,
    form2b: <><path d="M6 3h9l3 3v15H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
    campaignHistory: <><path d="M12 7v5l3 2" /><circle cx="12" cy="12" r="8" /><path d="M4 6V3M4 3h3" /></>,
    profile: <><circle cx="12" cy="8" r="3" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0">
      {paths[name]}
    </svg>
  );
};

const UciDashboardLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    dispatch(bootstrapContext());
  }, [dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearContext());
    navigate("/login");
  };

  const navItems = [
    { key: "campaigns", path: "/dashboard/uci" },
    { key: "manageAics", path: "/dashboard/uci/aics" },
    { key: "manageAreas", path: "/dashboard/uci/areas" },
    { key: "ucmp", path: "/dashboard/uci/ucmp" },
    { key: "ampReviewNav", path: "/dashboard/uci/amp-reviews" },
    { key: "campaignActivation", path: "/dashboard/uci/activation", separator: true },
    { key: "form2b", path: "/dashboard/uci/form2b" },
    { key: "campaignHistory", path: "/dashboard/uci/history", separator: true },
    { key: "My Profile", path: "/dashboard/uci/profile", icon: "profile", separator: true },
  ];

  return (
    <div className="portal-theme portal-uci min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-[#008C95] text-white shadow-md flex flex-col">
        <div className="p-6 border-b border-white/20">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-xl font-bold text-white">{t("uciPortal")}</h1>
            <LangToggle variant="sidebar-teal" />
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.key}
              to={item.path}
              className={`flex items-center gap-3 rounded-md px-4 py-2 ${item.separator ? "border-t border-white/25 pt-4 mt-3" : ""} ${location.pathname === item.path
                ? "bg-white/20 text-white font-semibold ring-1 ring-inset ring-white/20"
                : "text-white/90 hover:bg-black/10 hover:text-white"
                }`}
            >
              <SidebarIcon name={item.icon || item.key} />
              {t(item.key)}
            </Link>
          ))}
        </nav>
      </div>

      {/* Main Content Area */}
      <main id="uci-dashboard-content" className="min-w-0 flex-1 overflow-y-auto"><DashboardHeader accent="teal" onLogout={handleLogout} showLanguageToggle={false} /><div className="p-4 md:p-8">
        <Routes>
          <Route path="/" element={<CampaignListPage />} />
          <Route path="/history" element={<CampaignHistoryPage />} />
          <Route path="/aics" element={<AicManagementPage />} />
          <Route path="/areas" element={<AreaManagementPage />} />
          <Route path="/amp-reviews" element={<AmpReviewPage />} />
          <Route path="/ucmp" element={<UcmpPage />} />
          <Route path="/activation" element={<CampaignActivationPage />} />
          <Route path="/form2b" element={<Form2BPage />} />
          <Route path="/profile" element={<ProfilePage />} />


        </Routes>
      </div></main><ScrollToTopButton targetId="uci-dashboard-content" />
    </div>
  );
};

export default UciDashboardLayout;
