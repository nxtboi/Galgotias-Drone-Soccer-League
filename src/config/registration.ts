/**
 * Single switch for team registration, used by the website AND the server.
 *
 * false = registration closed: every "Register" button shows REGISTRATION_CLOSED_LABEL and
 *         leads to the "Registrations are closed" notice, and the server refuses new public
 *         registrations (including new team leaders via Google). Admins can still add teams.
 * true  = registration open again (all buttons and the form come back).
 */
export const REGISTRATION_OPEN = false;

/** Shown on every register button while registration is closed. */
export const REGISTRATION_CLOSED_LABEL = 'Registrations Closed';

/** Message the server returns when someone tries to register while it is closed. */
export const REGISTRATION_CLOSED_MESSAGE =
  'Registrations for GDSL 2026 are closed. Already registered? Sign in to your squad dashboard.';
