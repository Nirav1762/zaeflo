import React from "react";
import { useMatches } from "react-router-dom";

const ComingSoon = () => {
  const matches = useMatches();
  const currentMatch = matches[matches.length - 1];
  const title = currentMatch.handle?.title;

  return <div className="w-full h-full flex justify-center items-center text-secondary">{title} coming soon.......</div>;
};

export default ComingSoon;
