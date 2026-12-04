import { z } from "zod";
import { IsoDate, NonBlank, Sha256, Slug } from "./common";

export const CheckpointArtifact = z.strictObject({ path: NonBlank, sha256: Sha256 });

export const Checkpoint = z.strictObject({
  project: Slug,
  step: z.enum(["intake", "brief", "validated", "reviewed", "feedback"]),
  created_at: IsoDate,
  artifacts: z.array(CheckpointArtifact),
  hash: Sha256,
});
export type Checkpoint = z.infer<typeof Checkpoint>;
