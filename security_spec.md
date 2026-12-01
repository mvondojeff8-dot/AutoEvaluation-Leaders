# Security Specification — Je fais mon évaluation

## 1. Data Invariants
1. Every document in `/evaluations/{evaluationId}` MUST be created by a verified authenticated user (`request.auth != null && request.auth.token.email_verified == true`) with `authorUid == request.auth.uid` and `authorEmail == request.auth.token.email`.
2. Every evaluation document ID MUST match `^[a-zA-Z0-9_-]+$` and stay within `<= 128` characters.
3. Every evaluation MUST contain strictly the 13 allowed keys, with `createdAt == request.time`, valid numeric score ranges (`totalScore` in `[0, 100]`, `axe1Score` in `[0, 35]`, `axe2Score` in `[0, 30]`, `axe3Score` in `[0, 20]`, `axe4Score` in `[0, 15]`), exact 19-key `answers` map, and bounded `openResponses` map (`10_titres`, `10b_formations`, `O1`, `O2`).
4. Evaluations are immutable once submitted (`allow update: if false;`) to prevent post-submission tampering. Only the owner or admin may delete an evaluation.
5. `authorEmail` is PII; reads (`get` and `list`) are strictly restricted to the document owner (`authorUid == request.auth.uid`) or verified administrator (`isBootstrappedAdmin()`).
6. `/admins/{adminUid}` can only be read, created, or deleted by the bootstrapped admin (`mvondojeff8@gmail.com` with `email_verified == true`), preventing self-assigned privilege escalation.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating `/evaluations/eval_1` with `request.auth == null`.
2. **Unverified Email Create**: Creating `/evaluations/eval_1` with `email_verified == false`.
3. **Identity Spoofing**: Creating `/evaluations/eval_1` with `authorUid: "someone_else"` != `request.auth.uid`.
4. **Email Spoofing**: Creating `/evaluations/eval_1` with `authorEmail: "mvondojeff8@gmail.com"` when authenticated as another user.
5. **Ghost Field / Shadow Key Injection**: Creating `/evaluations/eval_1` with an extra key `isAdmin: true` or `verified: true`.
6. **ID Poisoning**: Creating `/evaluations/invalid$id..` or a 500-character document ID.
7. **Score Overflow**: Creating `/evaluations/eval_1` with `totalScore: 150` or `axe1Score: 99`.
8. **Missing Answers Key**: Creating `/evaluations/eval_1` with only 18 keys in `answers` or an extra shadow key in `answers`.
9. **Client Timestamp Forgery**: Creating `/evaluations/eval_1` with `createdAt` set to a client string instead of `request.time`.
10. **Blanket List Scraping**: Listing `/evaluations` as a regular user without filtering `authorUid == request.auth.uid`.
11. **Cross-User PII Read**: Calling `get(/evaluations/other_user_eval)` as a non-owner, non-admin user.
12. **Self-Assigned Admin Escalation**: Writing `/admins/{myUid}` as a non-bootstrapped user.
