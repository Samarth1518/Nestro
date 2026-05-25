import type {
  AudienceTag,
  DurationType,
  Facility,
  Gender,
  ListingStatus,
  ListingType,
  Rule,
} from "@/lib/listing-enums";

export const TYPE_LABELS: Record<ListingType, string> = {
  pg: "PG",
  shared_room: "Shared room",
  private_room: "Private room",
  apartment: "Apartment / Flat",
  temporary_stay: "Temporary stay",
};

export const FACILITY_LABELS: Record<Facility, string> = {
  wifi: "WiFi",
  ac: "AC",
  food: "Food included",
  furnished: "Furnished",
  parking: "Parking",
  laundry: "Laundry",
  attached_bathroom: "Attached bathroom",
  power_backup: "Power backup",
  water_24x7: "24×7 water",
};

export const RULE_LABELS: Record<Rule, string> = {
  non_smoker: "Non-smokers only",
  vegetarian_only: "Vegetarian only",
  no_pets: "No pets",
  quiet_hours: "Quiet hours",
};

export const AUDIENCE_LABELS: Record<AudienceTag, string> = {
  student: "Students",
  intern: "Interns",
  bachelor: "Bachelors",
  professional: "Professionals",
};

export const GENDER_LABELS: Record<Gender, string> = {
  boys: "Boys only",
  girls: "Girls only",
  unisex: "Unisex",
};

export const DURATION_LABELS: Record<DurationType, string> = {
  short: "Short-term",
  long: "Long-term",
  flexible: "Flexible",
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  active: "Active",
  inactive: "Inactive",
  occupied: "Occupied",
};
