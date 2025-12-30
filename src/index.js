// src/index.js
// Run with: node src/index.js
// Reads SAML metadata XML, parses it, prints results.

const fs = require("fs");
const path = require("path");
const { parseBasicMetadata } = require("./parseMetadata");

const metadataFilePath = path.resolve(
  process.cwd(),
  "metadata/sample-idp-metadata.xml"
);

try {
  const xmlText = fs.readFileSync(metadataFilePath, "utf-8");
  const result = parseBasicMetadata(xmlText);

  console.log("Role:     ", result.role);
  console.log("EntityID: ", result.entityID);

  if (result.ssoServices && result.ssoServices.length > 0) {
    console.log("\nSSO Services:");
    result.ssoServices.forEach((service, index) => {
      console.log(`  ${index + 1}. ${service.binding} -> ${service.location}`);
    });
  }

  if (result.acsServices && result.acsServices.length > 0) {
  console.log("\nACS Services:");
  result.acsServices.forEach((service, index) => {
    console.log(
      `  ${index + 1}. ${service.binding} -> ${service.location} (index=${service.index}, default=${service.isDefault})`
    );
  });
}

  // Certificates can be very long. We show count + a short preview.
  console.log("\nCertificates found:", result.certificates.length);

  if (result.certificates.length > 0) {
    const preview = result.certificates[0].slice(0, 30);
    console.log("First certificate preview:", preview + "...");
  }
} catch (error) {
  console.error("Error:", error.message);
  process.exit(1);
}


