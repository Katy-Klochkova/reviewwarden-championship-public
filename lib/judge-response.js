const INCLUDED = ['R044', 'R045', 'R046', 'R048', 'R049', 'R050', 'R051', 'R053', 'R056', 'R057'];
const NEEDS_REVIEW = ['R047', 'R052', 'R055'];
const PROTECTED = ['R054'];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function extractJudgeRunId(judge) {
  const judgeRunId = String(judge && judge.judge_run_id || '');
  assert(/^JURY-\d+-[a-z0-9]+$/.test(judgeRunId), 'Missing or malformed judge run ID');
  return judgeRunId;
}

function validateFlatJudgeResponse(judge) {
  assert(judge && typeof judge === 'object' && !Array.isArray(judge), 'Judge response must be a flat object');
  const judgeRunId = extractJudgeRunId(judge);
  const complaint = String(judge.complaint_text || '');
  const evidenceUrl = String(judge.evidence_url || '');
  assert(/^https:\/\/app\.reviewwarden\.tech\/evidence\/[a-f0-9]{64}$/.test(evidenceUrl), 'Missing or unexpected protected evidence URL');
  assert(judge.evidence_sha256 && /^[a-f0-9]{64}$/.test(judge.evidence_sha256), 'Missing PDF SHA-256 in judge response');
  assert(complaint.includes('Included review IDs: ' + INCLUDED.join(', ')), 'Included review IDs mismatch');
  assert(complaint.includes('Excluded - needs owner review: ' + NEEDS_REVIEW.join(', ') + '.'), 'Needs-review exclusions mismatch');
  assert(complaint.includes('Protected as likely genuine: R054; not included.'), 'Protected review ID mismatch');
  assert(complaint.includes('Owner review required | Not submitted by the agent'), 'Not-submitted label missing');
  assert(complaint.includes('Platform outcome: NOT_OBSERVED'), 'Platform outcome NOT_OBSERVED missing');
  assert(!/chat_id|approved_by|actor_id|access.code|token/i.test(complaint), 'Forbidden identifier found in appeal');
  assert(judge.reviews_count === INCLUDED.length, 'Judge included review count mismatch');
  assert(judge.needs_review_count === NEEDS_REVIEW.length, 'Judge needs-review count mismatch');
  assert(judge.protected_count === PROTECTED.length, 'Judge protected count mismatch');
  return {
    judgeRunId,
    analysisRunId: null,
    complaint,
    evidenceUrl,
    included: [...INCLUDED],
    needsReview: [...NEEDS_REVIEW],
    protectedIds: [...PROTECTED],
  };
}

module.exports = { extractJudgeRunId, validateFlatJudgeResponse, INCLUDED, NEEDS_REVIEW, PROTECTED };
