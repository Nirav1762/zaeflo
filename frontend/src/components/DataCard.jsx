import React from "react";

const DataCard = ({ cardThemeBg, cardThemeText, cardIcon, cardArrow, cardTrendData, cardTitle, cardMainData, cardYearlyData, badgeVisibility, arrowType, dataType, cardExtraMetrics }) => {
  return (
    <div className="bg-component-bg border border-component-border p-5 rounded-xl overflow-hidden shadow-theme-shadow">
      <div className="flex items-center justify-between gap-x-3 mb-3">
        <div className={`w-9 h-9 rounded-lg ${cardThemeBg} flex items-center justify-center`}>
          <span className={`material-symbols-outlined text-[16px]! ${cardThemeText}`}>{cardIcon}</span>
        </div>
        <div className={`${cardThemeBg} px-2 py-1.5 rounded-xl flex gap-x-1 items-center ${badgeVisibility}`}>
          <span className={`material-symbols-outlined text-[11px]! ${cardThemeText} ${arrowType}`}>{cardArrow}</span>
          <span className={`${cardThemeText} font-medium text-[12px] leading-none ${dataType}`}>{cardTrendData}</span>
        </div>
      </div>
      <p className="text-secondary text-[12px] leading-normal mb-1.5">{cardTitle}</p>
      <p className="font-bold text-[24px] text-primary leading-none mb-1.5">{cardMainData}</p>
      <p className="text-secondary text-[11px]">{cardYearlyData}</p>
      {cardExtraMetrics && <p className="text-secondary text-[11px]">{cardExtraMetrics}</p>}
    </div>
  );
};

export default DataCard;
