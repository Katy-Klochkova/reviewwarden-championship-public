const assert = require('assert');
const { extractJudgeRunId, validateFlatJudgeResponse, INCLUDED, NEEDS_REVIEW } = require('../lib/judge-response.js');

let passed = 0;
function check(name, condition) { assert(condition, name); passed += 1; }
function throws(fn) { try { fn(); return false; } catch { return true; } }
function fixture() {
  const complaint = [
    'Draft platform appeal',
    'Owner review required | Not submitted by the agent',
    'Included review IDs: ' + INCLUDED.join(', '),
    'Excluded - needs owner review: ' + NEEDS_REVIEW.join(', ') + '.',
    'Protected as likely genuine: R054; not included.',
    'Platform outcome: NOT_OBSERVED',
  ].join('\n');
  return {
    judge_run_id: 'JURY-9999-abc123',
    evidence_url: 'https://app.reviewwarden.tech/evidence/' + 'a'.repeat(64),
    evidence_sha256: 'b'.repeat(64),
    complaint_text: complaint,
    reviews_count: 10,
    needs_review_count: 3,
    protected_count: 1,
  };
}

const flat = fixture();
check('flat judge_run_id fixture accepted', extractJudgeRunId(flat) === flat.judge_run_id);
const validated = validateFlatJudgeResponse(flat);
check('flat response without analysis passes validation', validated.judgeRunId === flat.judge_run_id);
check('analysis_run_id remains null', validated.analysisRunId === null);
check('malformed judge_run_id rejected', throws(() => extractJudgeRunId({ judge_run_id: 'bad' })));
check('wrong included count rejected', throws(() => validateFlatJudgeResponse({ ...flat, reviews_count: 9 })));
check('wrong needs-review count rejected', throws(() => validateFlatJudgeResponse({ ...flat, needs_review_count: 2 })));
check('wrong protected count rejected', throws(() => validateFlatJudgeResponse({ ...flat, protected_count: 0 })));
check('invalid evidence URL rejected', throws(() => validateFlatJudgeResponse({ ...flat, evidence_url: 'https://example.com/file' })));
check('malformed evidence hash rejected', throws(() => validateFlatJudgeResponse({ ...flat, evidence_sha256: 'bad' })));
check('missing not-submitted label rejected', throws(() => validateFlatJudgeResponse({ ...flat, complaint_text: flat.complaint_text.replace('Owner review required | Not submitted by the agent', '') })));
check('missing platform outcome rejected', throws(() => validateFlatJudgeResponse({ ...flat, complaint_text: flat.complaint_text.replace('Platform outcome: NOT_OBSERVED', '') })));
check('forbidden identifier rejected', throws(() => validateFlatJudgeResponse({ ...flat, complaint_text: flat.complaint_text + '\nchat_id=1' })));

console.log(JSON.stringify({ status: 'PUBLIC OFFLINE JUDGE RESPONSE TEST PASS', tests: passed, network_write_performed: false }));
