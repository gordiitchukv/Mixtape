export type UserPreview = {
  id: string;
  first_name: string;
  last_name: string;
  avatar_seed: string;
};

export type PublicUser = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_seed: string | null;
};
