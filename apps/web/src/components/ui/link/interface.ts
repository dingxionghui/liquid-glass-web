import type { ComponentProps } from "react";

interface ILink extends ComponentProps<"a"> {
  href: string;
  follow?: (href: string, link: HTMLAnchorElement) => void;
}

type TLinkClick = Pick<ILink, "follow" | "href" | "onClick" | "target">;

export { type ILink, type TLinkClick };
