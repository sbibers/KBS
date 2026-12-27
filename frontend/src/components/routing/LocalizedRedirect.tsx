import { useLocation } from "react-router-dom";
import { PermanentRedirect } from "@/ssr/SsrContext";
import { langFromPath, localizePath } from "@/routing/lang";

/** 301 redirect that keeps the current page language unless localize is false. */
export const LocalizedRedirect = ({ to, localize = true }: { to: string; localize?: boolean }) => {
  const { pathname, search } = useLocation();
  const target = localize ? localizePath(to, langFromPath(pathname)) : to;
  return <PermanentRedirect to={`${target}${search}`} />;
};
