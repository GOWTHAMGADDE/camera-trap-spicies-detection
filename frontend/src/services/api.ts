import axios from "axios";

export interface Observation {
  species: string;
  class_id: number;
  confidence: number;
  bbox: { x1: number; x2: number; y1: number; y2: number };
}
export interface Frame {
  id: number | null;
  filename: string;
  status?: string;
  total_detections: number;
  processing_duration_ms: number;
  annotated_image_url: string | null;
  upload_timestamp: string | null;
  detections: Observation[];
}
export interface SpeciesStat {
  species_name: string;
  class_id: number;
  count: number;
  average_confidence: number;
}
export interface Statistics {
  total_images_analyzed: number;
  total_animals_detected: number;
  total_unique_species: number;
  average_confidence: number;
  recent_detections: Frame[];
  species_distribution: SpeciesStat[];
}
export interface Batch {
  total_files: number;
  successful: number;
  failed: number;
  total_animals_detected: number;
  results: Frame[];
}
export interface Species {
  class_id: number;
  species_name: string;
  observations_count: number;
}

const api = axios.create({ baseURL: "/api", timeout: 60000 });
function upload(
  files: File[],
  batch: boolean,
  confidence: number,
  overlap: number,
) {
  const form = new FormData();
  files.forEach((file) => form.append(batch ? "files" : "file", file));
  form.append("conf_threshold", String(confidence));
  form.append("iou_threshold", String(overlap));
  return form;
}
export const detectSingleImage = async (
  file: File,
  confidence = 0.25,
  overlap = 0.45,
) =>
  (await api.post<Frame>("/detect", upload([file], false, confidence, overlap)))
    .data;
export const detectBatchImages = async (
  files: File[],
  confidence = 0.25,
  overlap = 0.45,
) =>
  (
    await api.post<Batch>(
      "/detect/batch",
      upload(files, true, confidence, overlap),
    )
  ).data;
export const getStatistics = async () =>
  (await api.get<Statistics>("/statistics")).data;
export const getDetectionsHistory = async (
  skip = 0,
  limit = 50,
  species = "",
) =>
  (
    await api.get<{ total: number; items: Frame[] }>("/detections", {
      params: { skip, limit, species: species || undefined },
    })
  ).data;
export const getSpeciesList = async () =>
  (await api.get<Species[]>("/species")).data;
export const getExportCsvUrl = () => "/api/export/csv";
export function errorMessage(error: unknown) {
  const detail: unknown = axios.isAxiosError(error)
    ? error.response?.data?.detail
    : undefined;
  return typeof detail === "string"
    ? detail
    : "The request could not be completed. Check the connection and try again.";
}
