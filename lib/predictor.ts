export type PredictorInput = {
  rank: number;
  state: string;
  category: string;
};

export type PredictorResult =
  | { ok: true; colleges: readonly string[] }
  | { ok: false; reason: "predictor_api_unavailable" };

export function predictCollege(_input: PredictorInput): PredictorResult {
  return { ok: false, reason: "predictor_api_unavailable" };
}
