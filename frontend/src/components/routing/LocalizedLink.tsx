import { forwardRef, useCallback } from "react";
import { Link, NavLink, useLocation, type LinkProps, type NavLinkProps } from "react-router-dom";
import { langFromPath, localizePath } from "@/routing/lang";

/** Current URL language and a helper that prefixes paths with it. */
export const useLocalizedPath = () => {
  const { pathname } = useLocation();
  const lang = langFromPath(pathname);
  const to = useCallback((path: string) => localizePath(path, lang), [lang]);
  return { lang, to };
};

type StringTo<T> = Omit<T, "to"> & { to: string };

/** <Link> for public pages: "/contact" becomes "/ar/contact" on Arabic pages. */
export const LocalizedLink = forwardRef<HTMLAnchorElement, StringTo<LinkProps>>(({ to, ...rest }, ref) => {
  const { to: localize } = useLocalizedPath();
  return <Link ref={ref} to={localize(to)} {...rest} />;
});
LocalizedLink.displayName = "LocalizedLink";

export const LocalizedNavLink = forwardRef<HTMLAnchorElement, StringTo<NavLinkProps>>(({ to, ...rest }, ref) => {
  const { to: localize } = useLocalizedPath();
  return <NavLink ref={ref} to={localize(to)} {...rest} />;
});
LocalizedNavLink.displayName = "LocalizedNavLink";
