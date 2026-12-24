import type { NavigateFunction } from 'react-router-dom';

/**
 * Opens a dashboard page: straight there when signed in, otherwise through
 * Google sign-in, landing on that page afterwards
 */
export const openDashboardPage = (navigate: NavigateFunction, signedIn: boolean, url: string) => {
  if (signedIn) {
    navigate(url);
    return;
  }
  localStorage.setItem('redirect_after_login', url);
  navigate('/auth');
};

/** Every signed-out or public booking button opens the public Compass page */
export const openConsultation = (navigate: NavigateFunction) => navigate('/compass');
