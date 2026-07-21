import { useEffect } from "react";

export const useSeo = (title: string, description?: string) => {
  useEffect(() => {
    const fullTitle = `${title} | KBS`;
    document.title = fullTitle;

    if (description) {
      let tag = document.querySelector('meta[name="description"]');
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute("name", "description");
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", description);
    }
  }, [title, description]);
};
