# Security Specification — Je fais mon évaluation

## 1. Data Invariants
1. Every document in `/evaluations/{evaluationId}` MUST either be created by a verified authenticated user (`authorUid == request.auth.uid && authorEmail == request.auth.token.email`) OR submitted anonymously (`!isSignedIn() && authorUid == 'anonymous' && authorEmail == ''`). Anonymous submitters CANNOT spoof any real user's UID or email.
2. Every evaluation document ID MUST match `^[a-zA-Z0-9_-]+$` and stay within `<= 128` characters.
3. Every evaluation MUST contain strictly the 13 allowed keys, with `createdAt == request.time`, valid numeric score ranges (`totalScore` in `[0, 100]`, `axe1Score` in `[0, 35]`, `axe2Score` in `[0, 30]`, `axe3Score` in `[0, 20]`, `axe4Score` in `[0, 15]`), exact 19-key `answers` map, and bounded `openResponses` map (`10_titres`, `10b_formations`, `O1`, `O2`).
4. Evaluations are immutable once submitted (`allow update: if false;`) so anonymous or regular users cannot overwrite or alter any existing evaluation.
5. Reads (`get` and `list`) and `delete` on `/evaluations/{evaluationId}` remain strictly restricted to the verified owner (`authorUid == request.auth.uid`) or verified administrators (`mvondojeff8@gmail.com`, `mbondapaul@gmail.com`, or `/admins/{uid}`). Unauthenticated / anonymous visitors CANNOT read, list, or delete any evaluation.
6. `/admins/{adminUid}` can only be read, created, or deleted by the primary admin (`mvondojeff8@gmail.com` with `email_verified == true`), preventing self-assigned privilege escalation.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Spoofed UID**: Creating `/evaluations/eval_1` unauthenticated with `authorUid: "some_real_uid"` != `"anonymous"`.
2. **Unauthenticated Spoofed Email**: Creating `/evaluations/eval_1` unauthenticated with `authorEmail: "mvondojeff8@gmail.com"` != `""`.
3. **Authenticated Identity Spoofing**: Creating `/evaluations/eval_1` authenticated with `authorUid: "someone_else"` != `request.auth.uid`.
4. **Authenticated Email Spoofing**: Creating `/evaluations/eval_1` authenticated with `authorEmail: "mvondojeff8@gmail.com"` != `request.auth.token.email`.
5. **Ghost Field / Shadow Key Injection**: Creating `/evaluations/eval_1` with an extra key `isAdmin: true` or `verified: true`.
6. **ID Poisoning**: Creating `/evaluations/invalid$id..` or a 500-character document ID.
7. **Score Overflow**: Creating `/evaluations/eval_1` with `totalScore: 150` or `axe1Score: 99`.
8. **Missing Answers Key**: Creating `/evaluations/eval_1` with only 18 keys in `answers` or an extra shadow key in `answers`.
9. **Client Timestamp Forgery**: Creating `/evaluations/eval_1` with `createdAt` set to a client string instead of `request.time`.
10. **Anonymous Read / Scrape**: Calling `get` or `list` on `/evaluations` when unauthenticated (`request.auth == null`).
11. **Cross-User PII Read / Blanket List**: Calling `get` or `list` on `/evaluations` as a regular user without `authorUid == request.auth.uid`.
12. **Self-Assigned Admin Escalation**: Writing `/admins/{myUid}` as a non-bootstrapped user.
