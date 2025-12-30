// This is the main file we run with: node src/index.js
// It reads the XML file, sends it to the parser, and prints results.

const fs = require("fs");
const path = require("path");
const { parseBasicMetadata } = require("./parseMetadata");

// For now, we always read this sample file.
// Later, we will allow: --file metadata/whatever.xml
const metadataFilePath = path.resolve(
  process.cwd(),
  "metadata/sample-idp-metadata.xml"
);

try {
  // 1) Read the XML file as text
  const xmlText = fs.readFileSync(metadataFilePath, "utf-8");

  // 2) Parse the XML and extract basic info
  const result = parseBasicMetadata(xmlText);

  // 3) Print what we found
  console.log("Role:     ", result.role);
  console.log("EntityID: ", result.entityID);
  
  // 4) Print SSO Services if any exist
  // (SSO services appear for IdP metadata)
  if (result.ssoServices && result.ssoServices.length > 0) {
    console.log("\nSSO Services:");
    result.ssoServices.forEach((service, index) => {
      console.log(`  ${index + 1}. ${service.binding} -> ${service.location}`);
    });
  }
} catch (error) {
  
  // Friendly error output (file missing, invalid XML, etc.)
  console.error("Error:", error.message);
  process.exit(1);
}

