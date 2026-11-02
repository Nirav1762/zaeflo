import React from "react";

export function CustomToast({ type, title, message, closeToast }) {
  return (
    <div className="px-4 py-3.5 rounded-md bg-component-bg border border-component-border relative">
      <div className="flex items-start gap-x-3">
        <div className={`${type == "success" ? "bg-green-bg" : "bg-red-bg"} rounded-md flex flex-none items-center justify-center w-8 h-7`}>
          <span className={`material-symbols-outlined font-bold! text-[18px]! ${type == "success" ? "text-theme-green" : "text-theme-red"} block!`}>{type == "success" ? "check" : "close"}</span>
        </div>
        <div>
          <p className="font-semibold text-[14px] text-primary mb-0.5">{title}</p>
          <p className="text-[12px]! text-secondary">{message}</p>
        </div>
      </div>
      <button onClick={closeToast} className="absolute top-2 right-2">
        <span className="material-symbols-outlined text-[16px]! text-primary">close</span>
      </button>
    </div>
  );
}

export default CustomToast;
