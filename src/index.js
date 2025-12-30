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
} catch (error) {
  // Friendly error output (file missing, invalid XML, etc.)
  console.error("Error:", error.message);
  process.exit(1);
}

