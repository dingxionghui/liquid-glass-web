function importDocs() {
  return import("@/components/docs-layout");
}

let docs: Awaited<ReturnType<typeof importDocs>> | null = null;

async function loadDocs() {
  docs = await importDocs();
  return docs;
}

function loadedDocs() {
  return docs?.DocsLayout ?? null;
}

export { loadDocs, loadedDocs };
