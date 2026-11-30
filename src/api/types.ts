// Mirrors the hbnb-api response models (see hbnb-api README and Swagger).

export type Person = {
  id: string;
  first_name: string;
  last_name: string;
};

export type User = Person & {
  created_at: string;
  updated_at: string;
};

export type PrivateUser = User & {
  email: string;
};

export type Place = {
  id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  number_of_rooms: number;
  number_of_bathrooms: number;
  price_per_night: number;
  max_guests: number;
  amenity_ids: string[];
  host_id: string;
  host: Person;
  city: { id: string; name: string };
  country: { code: string; name: string };
  amenities: { id: string; name: string }[];
};

export type Review = {
  id: string;
  place_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  author: Person;
};

export type NewReview = Pick<Review, "rating" | "comment">;

export type Registration = Pick<PrivateUser, "email" | "first_name" | "last_name"> & {
  password: string;
};
