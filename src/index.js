// index.js is our entry point.
// It reads the XML file from disk, calls our parser function, and prints results.

const fs = require("fs");
const path = require("path");
const { parseEntityId } = require("./parseMetadata");

// For now, we hardcode the file path (simple MVP).
// Later we will support: node src/index.js --file <path>
const filePath = path.resolve(process.cwd(), "metadata/sample-idp-metadata.xml");

try {
  // Read raw XML text from the file
  const xml = fs.readFileSync(filePath, "utf-8");

  // Parse and extract the entityID
  const result = parseEntityId(xml);

  // Print to the terminal
  console.log("EntityID:", result.entityID);
} catch (err) {
  // If anything fails (file missing, invalid XML, etc.), show a clear error
  console.error("Error:", err.message);
  process.exit(1);
}
