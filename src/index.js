// src/index.js
// Run examples:
//   node src/index.js
//   node src/index.js --file metadata/sample-idp-metadata.xml
//   node src/index.js --file metadata/sample-sp-metadata.xml
//
// What this file does:
// 1) Read an XML metadata file
// 2) Parse it into a JS object (using parseBasicMetadata)
// 3) Print a summary to the terminal
// 4) Save the full result as JSON in /output

const fs = require("fs");
const path = require("path");
const { parseBasicMetadata } = require("./parseMetadata");

// Get the value after a flag like: --file metadata/something.xml
function getArgValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return null;
  return process.argv[index + 1] || null;
}

// Default file (if user does not pass --file)
const defaultFile = "metadata/sample-idp-metadata.xml";

// Use --file if provided, otherwise use default
const fileFromArgs = getArgValue("--file") || defaultFile;

// Turn that into a full path
const metadataFilePath = path.resolve(process.cwd(), fileFromArgs);

try {
  // 1) Read the XML file as raw text
  const xmlText = fs.readFileSync(metadataFilePath, "utf-8");

  // 2) Parse XML -> get structured results
  const result = parseBasicMetadata(xmlText);

  // 3) Print summary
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

  console.log("\nCertificates found:", result.certificates.length);
  if (result.certificates.length > 0) {
    const preview = result.certificates[0].slice(0, 30);
    console.log("First certificate preview:", preview + "...");
  }

  // 4) Save JSON output
  // Ensure /output exists (create it if missing)
  const outputDir = path.resolve(process.cwd(), "output");
  fs.mkdirSync(outputDir, { recursive: true });

  // Name the output file based on the input file name
  const inputBaseName = path.basename(fileFromArgs).replace(".xml", "");
  const outputFilePath = path.join(outputDir, `${inputBaseName}.json`);

  // Write the result object as pretty JSON
  fs.writeFileSync(outputFilePath, JSON.stringify(result, null, 2), "utf-8");

  console.log("\nSaved JSON to:", outputFilePath);
} catch (error) {
  // Friendly errors
  console.error("Error:", error.message);

  // Helpful hint for common mistake
  if (String(error.message).includes("ENOENT")) {
    console.error("Tip: Check your --file path. Example:");
    console.error("  node src/index.js --file metadata/sample-sp-metadata.xml");
  }

  process.exit(1);
}


