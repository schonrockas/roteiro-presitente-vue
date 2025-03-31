import {
  SignoutResponse,
  User,
  UserManager,
  WebStorageStateStore,
} from 'oidc-client-ts';

export const oidcSettings = {
  authority: `${import.meta.env.VITE_SECURITY_KEYCLOAK_URL}/realms/${
    import.meta.env.VITE_SECURITY_KEYCLOAK_REALM
  }`,
  client_id: import.meta.env.VITE_SECURITY_KEYCLOAK_CLIENT,
  redirect_uri: `${import.meta.env.VITE_SECURITY_KEYCLOAK_REDIRECT_URI}/callback`,
  response_type: 'code',
  scope: 'openid profile email',
  post_logout_redirect_uri: `${import.meta.env.VITE_SECURITY_KEYCLOAK_REDIRECT_URI}/logout`,
  userStore: new WebStorageStateStore({store: window.sessionStorage}),
};

const userManager = new UserManager(oidcSettings);

userManager.events.addAccessTokenExpired(async () => {
  try {
    await userManager.signinSilent();
  } catch (error) {
    console.error('Silent sign-in failed:', error);
    userManager.signinRedirect();
  }
});

export default {
  signIn(): Promise<void> {
    return userManager.signinRedirect();
  },
  signOut(): Promise<void> {
    return userManager.signoutRedirect();
  },
  handleRedirectCallback(): Promise<User | undefined> {
    return userManager.signinCallback();
  },
  getUser(): Promise<User | null> {
    return userManager.getUser();
  },
  handleRedirectLogout(): Promise<SignoutResponse | undefined> {
    return userManager.signoutCallback();
  },
};
