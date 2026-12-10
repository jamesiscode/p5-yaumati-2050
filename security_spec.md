# Security Specification — ClassPulse / Yaumati 2050

## 1. Data Invariants
1. Every `/rooms/{roomId}` document is owned by an authenticated, email-verified teacher (`ownerId == request.auth.uid`), with immutable `ownerId`, `roomId`, and `createdAt`.
2. Archived rooms (`status == 'archived'`) are terminally locked against further updates except by an admin.
3. Every `/rooms/{roomId}/submissions/{submissionId}` document must reference an existing active parent room (`exists(/databases/$(database)/documents/rooms/$(roomId))`).
4. Students can only create and update their own submission (`studentUid == request.auth.uid`) and can never modify teacher-controlled fields (`starsAwarded`, `teacherNudge`).
5. Room owners (teachers) can list and read all submissions in their own room and can only update `starsAwarded`, `teacherNudge`, `bonusUnlocked`, and `updatedAt` on student submissions.
6. All IDs match `^[a-zA-Z0-9_\-]+$` (and room codes `^[A-Z0-9_\-]+$`), all strings enforce `.size()`, arrays enforce `.size() <= MAX`, and timestamps match `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated write to `/rooms/2050`.
2. Unverified-email user creating `/rooms/2050`.
3. Identity spoofing: creating `/rooms/2050` with `ownerId != request.auth.uid`.
4. Shadow field injection: adding `isAdmin: true` or `extraField: 1` to `/rooms/2050`.
5. Oversized ID / string poisoning: `schoolName` > 120 chars or `roomId` with special characters.
6. Non-owner updating teacher controls (`screenFrozen`, `classPoints`) on `/rooms/2050`.
7. Updating an archived room (`status == 'archived'`) as a non-admin.
8. Creating an orphaned submission under a non-existent `/rooms/FAKE99/submissions/sub1`.
9. Student spoofing another user's `studentUid` on submission creation.
10. Student self-awarding `starsAwarded: 5` or editing `teacherNudge`.
11. Student listing all submissions across a room (`allow list` restricted to room owner or own `studentUid`).
12. Client-forged `createdAt` or `updatedAt` not equal to `request.time`.
