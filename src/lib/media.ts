/**
 * Public editorial media allowlist.
 * Only source assets with an approved review state are exposed.
 * Pending and unreviewed image IDs intentionally have no mapping.
 */
const approvedEditorialMedia: Record<string, string> = {
  "971e5709-7770-4a66-b892-6ab85038b847": "content-snare-agency-onboarding-guide.png",
  "f7a23cb8-a2df-42fb-a1e3-5235b2f03ba7": "client-reporting-workflow.png",
  "fc74ad6a-aeb6-4d3e-8d29-0695ca536b9a": "agency-account-manager-handoff-checklist.png",
  "d803b16f-c9be-4f8a-827b-2af788bfdb8e": "collect-client-feedback-agency-projects.png",
  "bac6a7fd-eab7-4ec6-9d97-3b81d1219777": "client-onboarding-checklist.png",
  "f8a9db44-6b02-4c46-9510-dcd7efab7cf7": "client-portal-setup-checklist.png",
  "3e2f6009-bab9-4441-b52d-657b7ac467ba": "filestage-vs-ziflow-approval-comparison.png",
  "a5947b4b-a007-433d-b8eb-78e571279071": "make-vs-zapier-agencies.png",
  "6f0b8923-1d1f-425b-ab80-4dd80fa4e6ed": "client-intake-form.png",
  "637fbe98-02ac-4310-b66a-1fd86c6b773a": "client-communication-plan-small-agency.png",
  "d96e41e6-12db-4338-ad93-bb3a9c6bff8c": "client-onboarding-software-comparison.png",
  "162cda8c-cbdc-4089-9a56-c1e9234c1c0b": "automate-client-onboarding-make.png",
  "867ec0d5-811e-4d5e-a967-c7d5ae6a23ae": "digital-agency-client-kickoff-agenda.png",
  "ed0a37bd-38dc-44c7-bc94-cb94fef4f51e": "client-onboarding-questionnaire.png",
  "2492cdc6-ad9c-44e0-bdbd-84bbe58c196f": "choosing-agency-software.png",
  "8ff908d4-7d70-47e7-badf-02ff8b1075d3": "creative-brief-template-small-agencies.png",
  "0ba24b4e-6567-4900-854d-198dff52ba93": "zapier-alternatives-small-agencies.png",
  "7a5f6aa3-6dca-4947-b77a-321f4f96f694": "content-approval-software-small-agencies.png",
  "c4bfcf7b-04a9-46d6-b8fe-090ba0c2ea6b": "agencyanalytics-pricing.png",
  "adbb23d7-6c2c-49d3-8753-96e9c3a091c8": "seo-client-reporting-tools.png",
  "44b20a27-8cc4-488e-84c7-0ff49f9705bc": "agency-operations-research-library.png",
  "b28441a2-57f7-4852-a3e1-62d7b37c4233": "choose-client-reporting-software.png",
  "764fa341-75b4-4bf3-bf8f-b68b2f2e96c4": "best-client-portals-small-agencies.png",
  "5f2be34d-1ba3-4c62-9603-e19db9ce2599": "n8n-vs-make-small-agency.png",
  "f84f1416-b1de-46d5-80ed-43675cab6f7e": "agency-content-calendar-client-approval-template.png",
  "86fcf39c-0e41-44f5-9993-1655d99a677d": "three-person-agency-stack.png",
  "45482d1b-64ac-4c3e-9ce1-1ce609b41889": "dashthis-vs-agencyanalytics-10-clients.png",
  "38cb21d3-9b13-4711-86f1-83ff34021d86": "manyrequests-client-portal-client-view.png",
  "9806e50b-261f-4d94-b2ca-5347209b94ad": "client-approval-workflow.png",
  "fd051148-f28c-406a-be84-4522d97288b1": "agency-automation-audit-checklist.png",
  "6a1af69f-333c-4614-91af-aaddef7ac2cf": "client-offboarding-checklist-digital-agencies.png",
  "f25289c4-8c55-4ec2-84ab-7e6b6b7ad37a": "agency-retainer-scope-template.png",
  "d275f663-0176-4664-8e92-256dc4df70d8": "write-client-report-commentary.png",
  "c1a3608f-5374-4e84-8790-45db8113049f": "agencyanalytics-alternatives.png",
  "de7ec375-72b6-48f1-b3fc-b5b816e6a25e": "make-pricing-agency-workflows.png",
  "c62906e3-4043-4901-8c64-93765df76ea7": "automated-client-reporting.png",
  "80dbcd42-860e-4d1c-b41c-8382ffb8bc8b": "agency-operations-calculators.png",
};

export function getApprovedEditorialImage(imageId: string | null | undefined): string | undefined {
  if (!imageId) return undefined;
  const filename = approvedEditorialMedia[imageId];
  return filename ? `/media/editorial/${imageId}/${filename}` : undefined;
}

export function getApprovedEditorialMediaEntries(): Array<[string, string]> {
  return Object.entries(approvedEditorialMedia);
}