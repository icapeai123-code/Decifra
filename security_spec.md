# Security Specification — Decifra Firestore Rules

## 1. Data Invariants
1. Every document in `/users/{userId}` and `/users/{userId}/documents/{docId}` is strictly private to the authenticated owner (`request.auth.uid == userId` with verified email).
2. No unauthenticated reads or writes are permitted anywhere in Firestore.
3. No cross-user reads or list queries are permitted (`allow list` evaluates `resource.data.ownerId == request.auth.uid` and path binding `userId == request.auth.uid`).
4. All string, array, map, and ID fields enforce explicit types, `.size()` bounds, allowlists (`enum`), and `keys().hasAll` + `keys().hasOnly` checks.
5. Immutable ownership fields (`uid`, `ownerId`, `id`, `createdAt`) cannot be reassigned during updates.
6. Client cannot reset or decrement `analisesUsadas` (`incoming().analisesUsadas >= existing().analisesUsadas`, starting at `0` on `create`), and `/users/{userId}` cannot be deleted by the client (`allow delete: if false`).
7. Billing fields `assinatura` and `creditos` are server-only (Stripe webhook via Admin SDK); client creates must initialize them as `{ ativa: false, plano: 'gratis', validaAte: null }` and `0`, and client updates cannot modify them.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/users/u1/documents/d1`
2. Unauthenticated write on `/users/u1`
3. Authenticated user `u2` reading `/users/u1/documents/d1`
4. Authenticated user `u2` creating `/users/u1/documents/d1` with `ownerId: "u2"`
5. Authenticated user `u1` creating `/users/u1/documents/d1` with `ownerId: "u2"` (identity spoofing)
6. Authenticated user `u1` with `email_verified: false` writing `/users/u1`
7. Shadow field injection (`isAdmin: true`) in `/users/u1` create or update
8. Client creating `/users/u1` with `assinatura.ativa: true` or `creditos: 5` or `analisesUsadas: -1`
9. Client updating `/users/u1` to modify `assinatura`, `creditos`, or decrement `analisesUsadas`
10. Client deleting `/users/u1` to reset `analisesUsadas`
11. Unbounded `resumo` (> 3 items) or invalid enum value for `urgencia.nivel` (`"critica"`)
12. Unscoped collection group or root document access outside `/users/{userId}`
