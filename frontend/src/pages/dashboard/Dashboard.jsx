import React from "react";
import DataCard from "../../components/DataCard";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData, fetchLeads, fetchLeadSources, fetchLeadStatuses } from "@/api/leadData";
import { DashboardChart } from "@/components/DashboardChart";
import { StandardTable } from "@/components/StandardTable";

const Dashboard = () => {
  const { data: leads = [] } = useQuery({ queryKey: ["leads"], queryFn: fetchLeads });
  const { data: leadSources = [] } = useQuery({ queryKey: ["leadSources"], queryFn: fetchLeadSources });
  const { data: leadStatuses = [] } = useQuery({ queryKey: ["leadStatuses"], queryFn: fetchLeadStatuses });
  const { data: dashboardData = [] } = useQuery({ queryKey: ["dashboardData"], queryFn: fetchDashboardData });

  console.log(dashboardData);
  return (
    <div className="py-5 px-6">
      <p className="text-secondary text-[11px] mb-1 pl-1">* The data depicted below is quarterly</p>
      <div className="grid grid-cols-4 gap-4 mb-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <DataCard cardThemeBg={"bg-green-bg"} cardThemeText={"text-theme-green"} cardIcon={"currency_rupee"} cardArrow={"arrow_outward"} cardTrendData={"+18.4%"} cardTitle={"Total Revenue"} cardMainData={"₹4.21Cr"} cardMonthlyData={"₹42,10,000 this month"} />
        <DataCard cardThemeBg={"bg-blue-bg"} cardThemeText={"text-theme-blue"} cardIcon={"target"} cardArrow={"arrow_outward"} cardTrendData={"+3.2%"} cardTitle={"Average Conversion Rate"} cardMainData={`${dashboardData.quarterlyConversionRate}%`} cardMonthlyData={`${dashboardData.monthlyConversionRate}% conversion rate this month`} />
        <DataCard cardThemeBg={"bg-orange-bg"} cardThemeText={"text-theme-orange"} cardIcon={"person_add"} cardArrow={"arrow_outward"} cardTrendData={"+22.1%"} cardTitle={"New Leads"} cardMainData={dashboardData.quarterlyLeads} cardMonthlyData={`${dashboardData.monthlyLeads} new leads this month`} />
        <DataCard cardThemeBg={"bg-purple-bg"} cardThemeText={"text-theme-purple"} cardIcon={"trip"} cardArrow={"arrow_outward"} cardTrendData={"+4.8%"} cardTitle={"Leads Closed"} cardMainData={dashboardData.quarterlyClosedLeads} cardMonthlyData={`${dashboardData.monthlyClosedLeads} leads closed this month`} />
      </div>
      <DashboardChart />
      <StandardTable leads={leads} leadSources={leadSources} leadStatuses={leadStatuses} />
    </div>
  );
};

export default Dashboard;
