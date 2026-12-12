declare global {
  interface Window {
    AppleID?: {
      auth: {
        init: (config: AppleIDConfig) => void;
        signIn: () => Promise<AppleIDAuthorization>;
      };
    };
  }
}

interface AppleIDConfig {
  clientId: string;
  scope?: string;
  redirectURI?: string;
  state?: string;
  nonce?: string;
  usePopup?: boolean;
}

interface AppleIDAuthorization {
  authorization: {
    code: string;
    id_token: string;
    state: string;
  };
  user?: {
    name?: {
      firstName?: string;
      lastName?: string;
    };
    email?: string;
  };
}

export {};
