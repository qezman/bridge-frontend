// Plain-language places for AWS regions, shown in the region sheet
const REGION_PLACES: Partial<Record<string, string>> = {
  "eu-west-1": "Ireland",
  "eu-west-2": "London",
  "eu-west-3": "Paris",
  "eu-central-1": "Frankfurt",
  "eu-north-1": "Stockholm",
  "us-east-1": "North Virginia",
  "us-east-2": "Ohio",
  "us-west-2": "Oregon",
  "ca-central-1": "Canada",
  "af-south-1": "Cape Town",
  "ap-southeast-1": "Singapore",
  local: "Your computer",
};

export const regionPlace = (region: string) => REGION_PLACES[region] ?? null;
