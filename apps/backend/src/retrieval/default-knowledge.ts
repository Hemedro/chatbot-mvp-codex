import type { RetrievedChunk } from "./vector-store.js";

const knowledgeByCustomer: Record<string, RetrievedChunk[]> = {
  global: [
    {
      sourceKey: "global:pricing-faq",
      sourceType: "faq",
      excerpt:
        "Pricing, onboarding, refund policy, and support coverage should be answered from the approved FAQ or customer documentation.",
      matchScore: 0.88,
    },
  ],
};

export function getDefaultKnowledge(customerKey: string) {
  return knowledgeByCustomer[customerKey] ?? knowledgeByCustomer.global ?? [];
}
