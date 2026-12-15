export const SERVICE_STATUSES = [
  ['NEW', 'New'],
  ['CONTACTED', 'Contacted'],
  ['RESUME_REVIEW', 'Resume review'],
  ['JOB_RESEARCH', 'Job research'],
  ['AWAITING_CUSTOMER_APPROVAL', 'Waiting for customer approval'],
  ['APPLYING', 'Applying'],
  ['ON_HOLD', 'On hold'],
  ['COMPLETED', 'Completed'],
  ['CANCELLED', 'Cancelled'],
]

export const ELIGIBILITY = [
  ['UNREVIEWED', 'Not reviewed'],
  ['ELIGIBLE', 'Eligible'],
  ['PARTIALLY_ELIGIBLE', 'Partly eligible'],
  ['NOT_ELIGIBLE', 'Not eligible'],
]

export const APPLICATION_STATUSES = [
  ['NOT_APPLIED', 'Not applied'],
  ['APPLIED', 'Applied'],
  ['UNDER_REVIEW', 'Under review'],
  ['INTERVIEW_SCHEDULED', 'Interview scheduled'],
  ['REJECTED', 'Rejected by employer'],
  ['OFFER_RECEIVED', 'Offer received'],
  ['WITHDRAWN', 'Withdrawn'],
]

export const CHANNELS = [
  ['PHONE', 'Phone'],
  ['WHATSAPP', 'WhatsApp'],
  ['EMAIL', 'Email'],
]

export const label = (list, value) => list.find(([key]) => key === value)?.[1] || value
