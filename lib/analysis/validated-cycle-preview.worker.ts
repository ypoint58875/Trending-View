import { setLiveSkewAndIgCreditObservations, type activeCycleRiskSnapshot } from "./vol-derivatives-risk";
import { buildValidatedCyclePreview, type ValidatedCyclePreview } from "./validated-cycle-preview";
import type { ValidatedCycleStrategy } from "./validated-cycle-strategy";
import type { SmaPositionOverlayOptions } from "./sma-position-overlay";

const scope = globalThis as unknown as {
  onmessage: (event: MessageEvent<{ risk: ReturnType<typeof activeCycleRiskSnapshot>; profile: ValidatedCycleStrategy; overlay?: SmaPositionOverlayOptions }>) => void;
  postMessage(message: { preview?: ValidatedCyclePreview; error?: string }): void;
};
scope.onmessage = (event) => {
  try {
    const { risk, profile, overlay } = event.data;
    setLiveSkewAndIgCreditObservations(risk.skew, risk.igCredit, risk.vvix, risk.identity);
    scope.postMessage({ preview: buildValidatedCyclePreview(profile, overlay) });
  }
  catch { scope.postMessage({ error: "Validated cycle preview calculation failed" }); }
};
