import { layoutMolecule } from "@atomia/render";
import type { MoleculeGraph } from "@atomia/chem";
self.onmessage = (event: MessageEvent<{ graph: MoleculeGraph }>) => {
  const { graph } = event.data;
  const result = layoutMolecule(graph);
  (self as unknown as { postMessage: (message: unknown) => void }).postMessage({ result });
};
