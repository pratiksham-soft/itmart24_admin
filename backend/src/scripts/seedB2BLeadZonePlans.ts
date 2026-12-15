import "../config/env";

import { seedB2BLeadZonePlans } from "../services/userPortalPlans.service";

async function main() {
  const plans = await seedB2BLeadZonePlans();

  console.log(`Synced ${plans.length} B2B Lead Zone plan(s) to current defaults:`);
  for (const plan of plans) {
    console.log(
      `- ${plan.name} (${plan.id}) active=${plan.isActive}: ${plan.description}`
    );
    for (const period of plan.periods) {
      const countrySummary = (period.countryPricing ?? [])
        .map((country) => `${country.countryCode} ${country.currencyCode} ${country.price}`)
        .join(", ");
      console.log(
        `  ${period.label} (${period.durationInMonths} mo): base price ${period.price}${
          countrySummary ? ` | country pricing: ${countrySummary}` : ""
        }`
      );
      console.log(`  features: ${plan.features.map((feature) => feature.title).join(" | ")}`);
    }
  }
}

main()
  .then(() => {
    console.log("B2B Lead Zone plans seed completed successfully.");
    process.exit(0);
  })
  .catch((error) => {
    console.error(
      "B2B Lead Zone plans seed failed:",
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  });
