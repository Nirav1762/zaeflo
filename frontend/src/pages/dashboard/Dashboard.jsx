import React from "react";
import DataCard from "../../components/DataCard";
import { DashboardChart } from "@/components/DashboardChart";
import { StandardTable } from "@/components/StandardTable";

const Dashboard = () => {
  return (
    <div className="py-5 px-6">
      <div className="grid grid-cols-4 gap-4 mb-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
        <DataCard cardThemeBg={"bg-green-bg"} cardThemeText={"text-theme-green"} cardIcon={"currency_rupee"} cardArrow={"arrow_outward"} cardTrendData={"+18.4%"} cardTitle={"Total Revenue"} cardMainData={"₹4.21Cr"} cardMonthlyData={"₹42,10,000 this month"} />
        <DataCard cardThemeBg={"bg-blue-bg"} cardThemeText={"text-theme-blue"} cardIcon={"target"} cardArrow={"arrow_outward"} cardTrendData={"+3.2%"} cardTitle={"Conversion Rate"} cardMainData={"24.7%"} cardMonthlyData={"127 of 514 leads closed this month"} />
        <DataCard cardThemeBg={"bg-orange-bg"} cardThemeText={"text-theme-orange"} cardIcon={"person_add"} cardArrow={"arrow_outward"} cardTrendData={"+22.1%"} cardTitle={"New Leads"} cardMainData={"97"} cardMonthlyData={"514 total leads this month"} />
        <DataCard cardThemeBg={"bg-purple-bg"} cardThemeText={"text-theme-purple"} cardIcon={"trip"} cardArrow={"arrow_outward"} cardTrendData={"+4.8%"} cardTitle={"Deals Won"} cardMainData={"31"} cardMonthlyData={"₹3.84Cr avg deal size this month"} />
      </div>
      <DashboardChart />
      <StandardTable />
    </div>
  );
};

export default Dashboard;
