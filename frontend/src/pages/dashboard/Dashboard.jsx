import React from "react";
import DataCard from "../../components/DataCard";

import { useQuery } from "@tanstack/react-query";
import { fetchLeadSources, fetchLeadStatuses, fetchRecentLeads } from "@/api/leadData";
import { fetchDashboardData } from "@/api/dashboardData";
import { DashboardChart } from "@/components/DashboardChart";
import { DashboardTable } from "@/components/DashboardTable";

const Dashboard = () => {
  const { data: recentLeads = [] } = useQuery({ queryKey: ["recentLeads"], queryFn: fetchRecentLeads });
  const { data: leadSources = [] } = useQuery({ queryKey: ["leadSources"], queryFn: fetchLeadSources });
  const { data: leadStatuses = [] } = useQuery({ queryKey: ["leadStatuses"], queryFn: fetchLeadStatuses });
  const { data: dashboardData, isLoading: dashboardLoading, isError: dashboardError } = useQuery({ queryKey: ["dashboardData"], queryFn: fetchDashboardData });

  if (dashboardLoading) {
    return <div className="h-108"></div>;
  }

  if (dashboardError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load dashboard data. Please try again.</p>
      </div>
    );
  }

  const formatYearlyRevenue = (amount, locale, currency) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  const formatMonthlyRevenue = (amount, locale, currency) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(amount);

  const yearlyRecurringRevenuePercentage = () => {
    const revenue = Number(dashboardData.yearlyRevenue) || 0;
    const recurringRevenue = Number(dashboardData.yearlyRepeatedRevenue) || 0;

    if (revenue === 0) return 0;

    return ((recurringRevenue / revenue) * 100).toFixed(0);
  };

  const yearlyRepeatBuyersPercentage = () => {
    const closedLeads = Number(dashboardData.yearlyClosedLeads) || 0;
    const repeatBuyers = Number(dashboardData.yearlyRepeatedLeadsClosed) || 0;

    if (closedLeads === 0) return 0;

    return ((repeatBuyers / closedLeads) * 100).toFixed(0);
  };

  return (
    <div className="py-5 px-6">
      <div className="flex mb-1 pl-1 gap-x-1">
        <p className="text-secondary text-[11px]">*</p>
        <p className="text-secondary text-[11px]"> The data depicted below is monthly and resets at the start of every month</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-5 max-xl:grid-cols-2 max-md:grid-cols-1">
        <DataCard badgeVisibility={`${dashboardData.monthlyRevenueGrowth != 0 ? "" : "hidden"} ${dashboardData.monthlyRevenueGrowth < 0 ? "bg-red-bg" : ""}`} arrowType={`${dashboardData.monthlyRevenueGrowth < 0 ? "rotate-90 text-theme-red" : ""}`} dataType={`${dashboardData.monthlyRevenueGrowth < 0 ? "text-theme-red" : ""}`} cardThemeBg={"bg-green-bg"} cardThemeText={"text-theme-green"} cardIcon={"money_bag"} cardArrow={"arrow_outward"} cardTrendData={`${dashboardData.monthlyRevenueGrowth < 0 ? "-" : "+"}${dashboardData.monthlyRevenueGrowth}% ${window.innerWidth < 720 ? "MoM" : "vs last month"}`} cardTitle={"Revenue"} cardMainData={formatMonthlyRevenue(dashboardData.monthlyRevenue, `en-${dashboardData.isoCode}`, dashboardData.currencyCode)} cardYearlyData={`${formatYearlyRevenue(dashboardData.yearlyRevenue, `en-${dashboardData.isoCode}`, dashboardData.currencyCode)} generated this year`} />
        <DataCard badgeVisibility={`${dashboardData.monthlyConversionGrowth != 0 ? "" : "hidden"} ${dashboardData.monthlyConversionGrowth < 0 ? "bg-red-bg" : ""}`} arrowType={`${dashboardData.monthlyConversionGrowth < 0 ? "rotate-90 text-theme-red" : ""}`} dataType={`${dashboardData.monthlyConversionGrowth < 0 ? "text-theme-red" : ""}`} cardThemeBg={"bg-blue-bg"} cardThemeText={"text-theme-blue"} cardIcon={"target"} cardArrow={"arrow_outward"} cardTrendData={`${dashboardData.monthlyConversionGrowth < 0 ? "-" : "+"}${dashboardData.monthlyConversionGrowth}% ${window.innerWidth < 720 ? "MoM" : "vs last month"}`} cardTitle={"Conversion Rate"} cardMainData={`${dashboardData.monthlyConversionRate}%`} cardYearlyData={`${dashboardData.yearlyConversionRate}% conversion rate maintained this year`} />
        <DataCard badgeVisibility={`${dashboardData.monthlyLeadsGrowth != 0 ? "" : "hidden"} ${dashboardData.monthlyLeadsGrowth < 0 ? "bg-red-bg" : ""}`} arrowType={`${dashboardData.monthlyLeadsGrowth < 0 ? "rotate-90 text-theme-red" : ""}`} dataType={`${dashboardData.monthlyLeadsGrowth < 0 ? "text-theme-red" : ""}`} cardThemeBg={"bg-orange-bg"} cardThemeText={"text-theme-orange"} cardIcon={"person_add"} cardArrow={"arrow_outward"} cardTrendData={`${dashboardData.monthlyLeadsGrowth < 0 ? "-" : "+"}${dashboardData.monthlyLeadsGrowth}% ${window.innerWidth < 720 ? "MoM" : "vs last month"}`} cardTitle={"New Leads"} cardMainData={dashboardData.monthlyLeads} cardYearlyData={`${dashboardData.yearlyLeads} unique lead${dashboardData.yearlyLeads > 1 || dashboardData.yearlyLeads == 0 ? "s" : ""} found this year`} />
        <DataCard badgeVisibility={`${dashboardData.monthlyLeadsClosedGrowth != 0 ? "" : "hidden"} ${dashboardData.monthlyLeadsClosedGrowth < 0 ? "bg-red-bg" : ""}`} arrowType={`${dashboardData.monthlyLeadsClosedGrowth < 0 ? "rotate-90 text-theme-red" : ""}`} dataType={`${dashboardData.monthlyLeadsClosedGrowth < 0 ? "text-theme-red" : ""}`} cardThemeBg={"bg-purple-bg"} cardThemeText={"text-theme-purple"} cardIcon={"trip"} cardArrow={"arrow_outward"} cardTrendData={`${dashboardData.monthlyLeadsClosedGrowth < 0 ? "-" : "+"}${dashboardData.monthlyLeadsClosedGrowth}% ${window.innerWidth < 720 ? "MoM" : "vs last month"}`} cardTitle={"New Leads Closed"} cardMainData={dashboardData.monthlyClosedLeads} cardYearlyData={`${dashboardData.yearlyClosedLeads} unique lead${dashboardData.yearlyClosedLeads > 1 || dashboardData.yearlyClosedLeads == 0 ? "s" : ""} closed this year`} />
        {dashboardData.yearlyRepeatedLeadsClosed > 0 && (
          <div className="grid gap-4 grid-cols-2 col-span-4 max-xl:col-span-2 max-md:grid-cols-1 max-md:col-span-1">
            <DataCard badgeVisibility={`hidden`} arrowType={``} dataType={``} cardThemeBg={"bg-orange-bg"} cardThemeText={"text-theme-orange"} cardIcon={"autorenew"} cardArrow={""} cardTrendData={``} cardTitle={"Annual Repeat Revenue"} cardMainData={formatMonthlyRevenue(dashboardData.yearlyRepeatedRevenue, `en-${dashboardData.isoCode}`, dashboardData.currencyCode)} cardYearlyData={yearlyRecurringRevenuePercentage() != 0 ? `${yearlyRecurringRevenuePercentage()}% of your revenue this year came from repeat buyers alone` : ""} />
            <DataCard badgeVisibility={`hidden`} arrowType={``} dataType={``} cardThemeBg={"bg-green-bg"} cardThemeText={"text-theme-green"} cardIcon={"sentiment_very_satisfied"} cardArrow={""} cardTrendData={``} cardTitle={"Annual Repeat Buyers"} cardMainData={dashboardData.yearlyRepeatedLeadsClosed} cardYearlyData={yearlyRepeatBuyersPercentage() != 0 ? `${yearlyRepeatBuyersPercentage()}% of your customers this year were repeat buyers` : ""} />
          </div>
        )}
      </div>
      <DashboardChart badgeVisibility={`${dashboardData.yearlyRevenueGrowth != 0 ? "" : "hidden"} ${dashboardData.yearlyRevenueGrowth < 0 ? "bg-red-bg" : ""}`} arrowType={`${dashboardData.yearlyRevenueGrowth < 0 ? "rotate-90 text-theme-red" : ""}`} dataType={`${dashboardData.yearlyRevenueGrowth < 0 ? "text-theme-red" : ""}`} chartData={dashboardData.chartData} isoCode={dashboardData.isoCode} currencyCode={dashboardData.currencyCode} yearlyRevenueGrowth={dashboardData.yearlyRevenueGrowth} />
      <DashboardTable leads={recentLeads} leadSources={leadSources} leadStatuses={leadStatuses} totalLeads={dashboardData.totalLeads} dashboardData={dashboardData} />
    </div>
  );
};

export default Dashboard;
