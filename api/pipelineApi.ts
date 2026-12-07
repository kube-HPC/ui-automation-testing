import axios from "axios";
import { getApiAuthHeaders } from "./authHeaders";
import { createAlgorithm } from "./algorithmApi";
import type { AlgorithmImageOptions } from "./mocks/Algorithms/algorithmPayload";
import { pipelinePayload } from "./mocks/Pipelines/pipelinePayload";
import { BACKEND_URL_ROOT, PREFIX } from "../config/env";

const API_URL = `${BACKEND_URL_ROOT}store/pipelines`;

/**
 * Deletes a pipeline from the HKube backend.
 *
 * The pipeline name is combined with the configured PREFIX environment variable
 * before sending the delete request.
 *
 * @param name - The base name of the pipeline to delete.
 */
export async function deletePipeline(name: string) {
  const headers = await getApiAuthHeaders();
  const url = `${API_URL}/${PREFIX}${name}`;
  await axios.delete(url, { headers });
}

/**
 * Fetches a stored pipeline from the HKube backend.
 *
 * The pipeline name is combined with the configured PREFIX environment variable
 * before sending the request. Use it to assert what a UI flow actually saved.
 *
 * @param name - The base name of the pipeline to fetch.
 * @returns The stored pipeline descriptor.
 */
export async function getPipeline(name: string) {
  const headers = await getApiAuthHeaders();
  const url = `${API_URL}/${PREFIX}${name}`;
  const response = await axios.get(url, { headers });
  return response.data;
}

/**
 * Returns whether a stored pipeline exists in the HKube backend.
 *
 * @param name - The base name of the pipeline (PREFIX is added automatically).
 * @returns true when the pipeline exists, false on 404.
 */
export async function pipelineExists(name: string) {
  try {
    await getPipeline(name);
    return true;
  } catch (e: any) {
    if (e?.response?.status === 404) return false;
    throw e;
  }
}

/**
 * Creates a pipeline in the HKube backend.
 *
 * Before creating the pipeline, this function attempts to remove an existing
 * pipeline with the same name to avoid conflicts between test executions.
 *
 * The algorithm name is prefixed before being added to the pipeline payload,
 * because algorithms created through createAlgorithm are stored with the test prefix.
 *
 * @param pipelineName - The base name of the pipeline to create.
 * @param algorithmName - The base name of the algorithm used by the pipeline.
 * @param concurrentPipelinesAmount - Optional max concurrent runs; extra runs wait in the queue.
 * @returns The created pipeline response data.
 */
export async function createPipeline(
  pipelineName: string,
  algorithmName: string,
  concurrentPipelinesAmount?: number,
) {
  // cleanup any existing pipeline with the same name to avoid conflicts
  await deletePipeline(pipelineName).catch((e) => {
    if (e?.response?.status !== 404) throw e;
  });

  // algorithmName is already prefixed by createAlgorithm
  const prefixedAlgorithmName = `${PREFIX}${algorithmName}`;
  const payload = pipelinePayload(
    pipelineName,
    prefixedAlgorithmName,
    concurrentPipelinesAmount,
  );
  const headers = await getApiAuthHeaders();
  const response = await axios.post(API_URL, payload, { headers });
  return response.data;
}

/**
 * Creates an algorithm and then creates a pipeline that uses it.
 *
 * Use this helper when a test requires a complete pipeline setup,
 * including the required algorithm dependency.
 *
 * @param pipelineName - The base name of the pipeline to create.
 * @param algorithmName - The base name of the algorithm to create and attach to the pipeline.
 * @param imageOptions - Optional image override or long-running image selection.
 * @param concurrentPipelinesAmount - Optional max concurrent runs; extra runs wait in the queue.
 * @returns The created pipeline response data.
 */
export async function createPipelineWithAlgorithm(
  pipelineName: string,
  algorithmName: string,
  imageOptions?: AlgorithmImageOptions,
  concurrentPipelinesAmount?: number,
) {
  await createAlgorithm(algorithmName, imageOptions);
  return createPipeline(pipelineName, algorithmName, concurrentPipelinesAmount);
}
