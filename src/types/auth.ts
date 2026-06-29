export type SignupPayload = {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  profileImageUri: string | null;
  acceptedTerms: boolean;
};

export type AuthUser = {
  fullName: string;
  email: string;
  phoneNumber: string;
  profileImageUri: string | null;
};
