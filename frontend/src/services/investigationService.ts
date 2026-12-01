
import { API_BASE_URL, apiRequest } from "./api/apiClient";

import type {
  CreateInvestigationRequest,
  CreateInvestigationResponse,
  InvestigationDetails,
} from "../features/investigations/types/investigation";

export async function createInvestigation(
  payload: CreateInvestigationRequest,
): Promise<CreateInvestigationResponse> {
  return apiRequest<CreateInvestigationResponse>(
    "/api/v1/investigations",
    {
      method: "POST",
      body: payload,
    },
  );
}

export async function uploadEvidence(
  investigationId: string,
  files: File[],
): Promise<void> {
  const formData = new FormData();

  files.forEach((file) => {
    formData.append("files", file);
  });

  await fetch(
    `${API_BASE_URL}/api/v1/investigations/${investigationId}/files`,
    {
      method: "POST",
      body: formData,
    },
  );
}

export async function getInvestigation(
  investigationId: string,
): Promise<InvestigationDetails> {
  return apiRequest<InvestigationDetails>(
    `/api/v1/investigations/${investigationId}`,
    {
      method: "GET",
    },
  );
}
