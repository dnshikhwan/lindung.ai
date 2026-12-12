# App prototype — Design

Date: 2026-12-12
Status: approved by the owner.
Size: project.

## 1. Intent and why

The owner wants to see the product before building the backend, so the screens show what `core-java` has to provide. The prototype is also something recruiters can click through early.

**Success:** a visitor on the landing page can sign up or log in, walk Mask → Ask → Restore on sample data, and see the reveal recorded in the audit log.

## 2. Goals, non-goals, anti-goals

**Goals**
- Clickable screens for every flow in the main design, plus sign-up and users.
- Mock data shaped like the future API, so screens can later be connected one at a time.
- Landing page: Log in and Sign up lead into the prototype; GitHub moves to the footer.

**Non-goals**
- Any backend, real authentication, real upload or real AI.
- Settings screens, password reset, email invites.
- Final visual polish beyond the existing design system.

**Anti-goals**
- A visitor being able to put real personal data or a real password into it.
- A visitor believing it is a working product. Every app screen carries a "Sample data" label.
- Raw values visible to a role that may not reveal them.

## 3. Constraints

- Stays a static export in `web/`: no server code, cookies, analytics or third-party requests.
- Existing design system (`DESIGN.md`): viridian means masked or primary action, amber means raw personal data, and every colour has a text label.
- Existing copy rules (forbidden words, no name-detection claim).
- Light and dark mode, 360px and up. The landing page still works without JavaScript; app screens may require it and say so.
- Synthetic data only.

## 4. Approaches

1. **Routes in the existing Next.js app with mock data (chosen).** Real components that survive into the product. Costs more than drawings, and the public site grows.
2. **Separate prototype app.** Keeps the landing page untouched, but the screens would be rebuilt or moved later.
3. **Static mockups (Figma or Canva).** Fastest, but not clickable enough to test the flows and nothing is reused.

## 5. Screens

| Screen | Shows | Actions | Roles |
|---|---|---|---|
| Sign up | Workspace name, your name | Create workspace; you become ADMIN | visitor |
| Log in | A choice of sample accounts, one per role | Enter | visitor |
| Documents | Name, status (uploaded, masked, indexed, needs review, failed), PII count, date | Add a sample document and watch its status change; open | ANALYST, OFFICER, ADMIN |
| Document detail | Masked text with highlighted tokens, count by PII type, review or failure reason | Ask about this document | ANALYST, OFFICER, ADMIN |
| Chat | Suggested questions, masked answers, citations to documents | Ask; OFFICER reveals with a required reason | ANALYST, OFFICER, ADMIN |
| Audit log | Time, user, role, action, document, reason | Filter by user, action, date | AUDITOR, ADMIN |
| Users | Name, role, date added | Add user, change role | ADMIN |

A role sees only its own screens in the navigation. AUDITOR lands on Audit log; others land on Documents. A new workspace starts with no documents, so the first-run empty state is visible.

## 6. States

- Documents: empty, processing, needs review, failed.
- Chat: no question yet, answering, no matching document, reveal refused for non-OFFICER, reason missing.
- Audit log: empty, no results for filters.
- Opening a screen your role may not see: a "not available to your role" message.

## 7. Behaviour

- Data lives in the browser tab only (memory or `sessionStorage`) and resets when the tab closes.
- No password or email fields.
- "Add document" picks from prepared synthetic documents; no file is read.
- Chat answers are prepared for the suggested questions. There is no free-text box.
- Revealing shows the raw values in amber and adds an audit entry with the reason.
- A sample account switcher in the app header lets a visitor change role.

## 8. Landing page changes

- Header: **Log in** and **Sign up**. Hero primary button: **Sign up**.
- **View on GitHub** moves to the footer.
- Update `PRODUCT.md`, the landing surface brief, `web/src/lib/content.ts` and the tests, which all currently name GitHub as the single action.

## 9. Designer's calls (owner may change)

- ADMIN sees documents masked and cannot reveal.
- AUDITOR sees only the audit log.
- Role names shown as in the main design.
- Routes live under `/app`, with `/login` and `/signup` outside it.

## 10. Left to the builder

Layout within each screen, component choice from shadcn/ui, mock data contents, state management, and route shapes that work with static export.
