/**
 * Someone who signs up to write for the Expert Panel is sent to the apply step
 * after sign-in. That same destination tells us they are an expert, so Zoho
 * gets Lead Source "Expert Panel" (a Zoho rule then sets Contact Type).
 * It also travels with the Instagram / Facebook browser handoff.
 */
export const EXPERT_APPLY_PATH = '/dashboard/expert-panel';
const KEY = 'redirect_after_login';

export const markExpertSignup = () => localStorage.setItem(KEY, EXPERT_APPLY_PATH);

export const isExpertSignup = () => (localStorage.getItem(KEY) || '').split(/[?#]/)[0] === EXPERT_APPLY_PATH;

/** The menu's Sign In: an expert sign-up only when used on the Expert Panel page */
export const markMenuSignIn = () => {
  const path = window.location.pathname;
  if (path.replace(/\/$/, '') === '/expert-panel') markExpertSignup();
  else if (isExpertSignup()) localStorage.removeItem(KEY);
  if (path.startsWith('/blog/')) {
    sessionStorage.setItem('auth_context_blog', JSON.stringify({ title: document.title }));
  }
};
