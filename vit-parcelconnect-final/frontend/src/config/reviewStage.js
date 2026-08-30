// Controls which parts of the UI are switched on for the current project
// review milestone. The backend and all controllers underneath stay fully
// implemented regardless of stage — this only gates what's demoed/visible,
// so each review shows a clear, incremental slice of the system instead of
// the whole thing at once.
//
// Review 1: Auth, Trips, Parcel Requests (post -> browse -> request -> accept/reject)
// Review 2: + Transactions (OTP-based delivery confirmation, history)
// Review 3: + Disputes (student-facing) + Admin dashboard, final polish

export const REVIEW_STAGE = Number(import.meta.env.VITE_REVIEW_STAGE) || 1;

export const FEATURES = {
  transactions: REVIEW_STAGE >= 2, // OTP handover + transaction history
  disputes: REVIEW_STAGE >= 3,     // student-facing dispute filing
};
