// We use fast-xml-parser to convert XML text into a normal JavaScript object.
// That process is called "parsing".
const { XMLParser } = require("fast-xml-parser");

/**
 * parseEntityId
 * Goal: Extract ONLY the entityID from SAML metadata.
 *
 * Why start small?
 * - If this works, it proves our XML parsing settings are correct.
 * - Then we can safely add more fields (SSO URLs, cert, role detection).
 */
function parseEntityId(xmlString) {
  // XMLParser settings:
  // - ignoreAttributes: false  -> keep XML attributes (like entityID="...")
  // - attributeNamePrefix: "@_" -> attributes show up as "@_entityID"
  // - removeNSPrefix: true     -> removes namespace prefixes (ds:, md:) to keep keys simple
  // - trimValues: true         -> removes extra spaces/newlines in values
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: true,
    trimValues: true,
  });

  // Parse XML string -> JS object
  const data = parser.parse(xmlString);

  // SAML metadata usually starts with EntityDescriptor as the root element.
  // If it's missing, it's probably not SAML metadata (or the XML is different/invalid).
  const entity = data?.EntityDescriptor;
  if (!entity) {
    throw new Error("Not valid SAML metadata: missing EntityDescriptor");
  }

  // entityID is an XML attribute on <EntityDescriptor ... entityID="...">
  // Because of attributeNamePrefix "@_", it becomes: entity["@_entityID"]
  const entityID = entity?.["@_entityID"] || null;

  // Return a small, clean object for now.
  return { entityID };
}

module.exports = { parseEntityId };
