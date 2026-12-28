import { lazy, useState } from "react";
import { registerComponent } from "@liquid-glass/react/utils/register-component";
import type { ILazyDocsLayout } from "./interface";
import { loadDocs, loadedDocs } from "./utils/app.util";

const PendingDocsLayout = lazy(() =>
  loadDocs().then((module) => ({ default: module.DocsLayout })),
);

const LazyDocsLayoutBase = ({ pathname }: ILazyDocsLayout) => {
  const [Layout] = useState(() => loadedDocs() ?? PendingDocsLayout);
  return <Layout pathname={pathname} />;
};

const LazyDocsLayout = registerComponent("LazyDocsLayout", LazyDocsLayoutBase);

export { LazyDocsLayout };
