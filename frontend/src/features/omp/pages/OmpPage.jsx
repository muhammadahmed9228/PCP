import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, FormProvider } from "react-hook-form";
import { fetchOmp, saveOmpDraft, finalizeOmp, clearOmp } from "../store/ompSlice";
import { fetchTeams } from "../../teams/store/teamSlice";
import { fetchGeography } from "../../geography/store/geographySlice";
import { TabSetupLocation, TabPopulation, TabMaterials } from "../components/OmpFormTabs";
import OmpSnapshot from "../components/OmpSnapshot";
import { useTranslation } from "react-i18next";
import "../../../i18n/i18n";
import ExportExcelButton from "../../../components/shared/ExportExcelButton";
import OmpTeamTotals from "../components/OmpTeamTotals";

const OmpPage = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { data: ompData, loading } = useSelector((state) => state.omp);
  const { teams } = useSelector((state) => state.teams);
  const { routes } = useSelector((state) => state.geography);
  const context = useSelector((state) => state.context);
  
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [totalsRevision, setTotalsRevision] = useState(0);

  const activeAreaId = context?.areaId;

  const methods = useForm({
    defaultValues: ompData || {}
  });

  // Load prerequisites
  useEffect(() => {
    dispatch(fetchTeams());
    if (activeAreaId && activeAreaId.length === 24) {
      dispatch(fetchGeography(activeAreaId));
    }
  }, [dispatch, activeAreaId]);

  // When team and day change, auto-select route assigned to that team & day if available
  useEffect(() => {
    if (selectedTeamId && selectedDay && routes.length > 0) {
      const matchingRoute = routes.find(
        (r) =>
          (r.team?._id === selectedTeamId || r.team === selectedTeamId) &&
          Number(r.campaignDay) === Number(selectedDay)
      );
      if (matchingRoute) {
        setSelectedRouteId(matchingRoute._id);
      }
    }
  }, [selectedTeamId, selectedDay, routes]);

  // Load OMP when Team and Day are selected
  useEffect(() => {
    if (selectedTeamId && selectedDay) {
      dispatch(fetchOmp({ teamId: selectedTeamId, day: selectedDay, routeId: selectedRouteId }));
    } else {
      dispatch(clearOmp());
      methods.reset({});
    }
  }, [selectedTeamId, selectedDay, selectedRouteId, dispatch, methods]);

  // Sync loaded data to form
  useEffect(() => {
    if (ompData) {
      methods.reset(ompData);
      if (ompData.route) setSelectedRouteId(ompData.route);
    }
  }, [ompData, methods]);

  // Filter for Mobile Teams only
  const mobileTeams = teams.filter(t => t.teamType === "Mobile");
  const isFinalized = ompData?.status === "Finalized";

  // Filter routes for this team & day if available, otherwise show all routes for area
  const teamRoutes = routes.filter(
    (r) =>
      (!selectedTeamId || r.team?._id === selectedTeamId || r.team === selectedTeamId) &&
      (!selectedDay || Number(r.campaignDay) === Number(selectedDay))
  );
  const displayedRoutes = teamRoutes.length > 0 ? teamRoutes : routes;

  const handleSaveDraft = async (data) => {
    if (!selectedTeamId || !selectedDay || !selectedRouteId) {
      alert(t("selectTeamDayRouteBeforeSaving"));
      return;
    }
    
    const payload = { ...data, routeId: selectedRouteId };
    const result = await dispatch(saveOmpDraft({ teamId: selectedTeamId, day: selectedDay, data: payload }));
    if (saveOmpDraft.fulfilled.match(result)) setTotalsRevision(value => value + 1);
  };

  const handleFinalize = async () => {
    if (window.confirm(t("finalizeOmpConfirm"))) {
      const result = await dispatch(finalizeOmp({ teamId: selectedTeamId, day: selectedDay }));
      if (finalizeOmp.fulfilled.match(result)) setTotalsRevision(value => value + 1);
    }
  };

  const tabs = [
    { label: t("ompSnapshotTab"), component: <OmpSnapshot data={ompData} /> },
    { label: t("ompLocationTab"), component: <TabSetupLocation /> },
    { label: t("ompPopulationTab"), component: <TabPopulation /> },
    { label: t("ompMaterialsTab"), component: <TabMaterials /> }
  ];

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">{t("operationalMicroPlanTitle")}</h2>
        <div className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap lg:w-auto lg:items-center">
          {context?.areaName && (
            <span className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded">
              {t("area")}: <strong className="text-gray-800">{context.areaName} ({context.areaNo})</strong>
            </span>
          )}
          <ExportExcelButton collectionName="omp" campaignId={context?.campaign?._id} teamId={selectedTeamId} disabled={!selectedTeamId || !context?.campaign?._id} />
        </div>
      </div>
      
      {/* Selection Header */}
      <div className="grid grid-cols-1 gap-4 rounded-lg border bg-white p-3 shadow sm:p-4 lg:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-gray-700">{t("selectMobileTeam")}</label>
          <select 
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="">{t("selectTeam")}</option>
            {mobileTeams.map(team => (
              <option key={team._id} value={team._id}>{t("team")} {team.teamNo} ({team.leader?.name})</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">{t("campaignDay")}</label>
          <select 
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="">{t("selectDay")}</option>
            <option value="1">{t("geoDay", { day: 1 })}</option>
            <option value="2">{t("geoDay", { day: 2 })}</option>
            <option value="3">{t("geoDay", { day: 3 })}</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">{t("assignedRoute")}</label>
          <select 
            value={selectedRouteId}
            onChange={(e) => setSelectedRouteId(e.target.value)}
            disabled={isFinalized}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md disabled:bg-gray-100"
          >
            <option value="">{t("selectRoute")}</option>
            {displayedRoutes.map(r => (
              <option key={r._id} value={r._id}>
                {t("route")} {r.routeNo}: {r.routeName} ({t("geoDay", { day: r.campaignDay })})
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedTeamId || !selectedDay ? (
        <div className="bg-white p-8 text-center rounded-lg shadow border">
          <p className="text-gray-500">{t("selectMobileTeamDayHint")}</p>
        </div>
      ) : (
        <div className="flex min-w-0 flex-col rounded-lg bg-white shadow">
          <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6 ${isFinalized ? "bg-red-50 text-red-800" : "bg-blue-50 text-blue-800"}`}>
            <span className="font-semibold">{t("status")}: {ompData?.status ? t(`ampStatus${ompData.status}`, { defaultValue: ompData.status }) : t("noDraftYet")}</span>
            {isFinalized && <span className="text-sm font-medium">{t("lockedReadOnly")}</span>}
          </div>

          <FormProvider {...methods}>
            <form onSubmit={methods.handleSubmit(handleSaveDraft)} className="flex flex-col flex-1">
              <div className="flex min-w-0 overflow-x-auto border-b bg-gray-50">
                {tabs.map((tab, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    className={`shrink-0 whitespace-nowrap px-4 py-3 text-sm font-medium sm:px-6 ${
                      activeTab === idx ? "border-b-2 border-blue-600 text-blue-700 bg-white" : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="min-w-0 p-3 sm:p-6">
                <fieldset disabled={isFinalized}>
                  {tabs[activeTab].component}
                </fieldset>
              </div>

              <div className="flex flex-col justify-end gap-2 border-t bg-gray-50 p-3 sm:flex-row sm:gap-4 sm:p-6">
                <button
                  type="submit"
                  disabled={isFinalized || loading || !selectedRouteId}
                  className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                  title={!selectedRouteId ? t("selectAssignedRoute") : ""}
                >
                  {loading ? t("saving") : t("saveDraft")}
                </button>
                <button
                  type="button"
                  onClick={methods.handleSubmit(handleFinalize)}
                  disabled={isFinalized || !ompData?._id}
                  className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {t("finalizeLock")}
                </button>
              </div>
            </form>
          </FormProvider>
        </div>
      )}
      <OmpTeamTotals key={`${selectedTeamId}-${context?.campaign?._id || ''}`} teamId={selectedTeamId} campaignId={context?.campaign?._id} refreshKey={totalsRevision} />
    </div>
  );
};

export default OmpPage;
