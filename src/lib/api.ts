import type { ClusterSummary, CorrelationPair, Patient } from "../types";

async function getJson<T>(url: string): Promise<T> {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Error HTTP ${response.status} llamando a ${url}`);
    }

    return response.json() as Promise<T>;
}

export function fetchPatients(): Promise<Patient[]> {
    return getJson<Patient[]>("/api/patients");
}

export function fetchPatient(id: string): Promise<Patient> {
    return getJson<Patient>(`/api/patients/${encodeURIComponent(id)}`);
}

export function fetchSimilarPatients(id: string): Promise<Patient[]> {
    return getJson<Patient[]>(`/api/patients/${encodeURIComponent(id)}/similar`);
}

export function fetchClusters(): Promise<ClusterSummary[]> {
    return getJson<ClusterSummary[]>("/api/clusters");
}

export function fetchCorrelations(): Promise<CorrelationPair[]> {
    return getJson<CorrelationPair[]>("/api/correlations");
}