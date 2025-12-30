// This file contains the code that "parses" SAML metadata.
// Parse = turn XML text into a JavaScript object we can read.

const { XMLParser } = require("fast-xml-parser");

/**
 * parseBasicMetadata(xmlString)
 * Goal (for now):
 * 1) Get entityID
 * 2) Detect if the metadata is for an IdP or an SP
 */
function parseBasicMetadata(xmlString) {
  // IMPORTANT SETTINGS:
  // ignoreAttributes: false -> we NEED attributes like entityID="..."
  // attributeNamePrefix: "@_" -> attributes become keys like "@_entityID"
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: true, // makes tag names simpler (removes ds: / md:)
    trimValues: true,
  });

  // Turn XML string into a JavaScript object
  const parsedXml = parser.parse(xmlString);

  // In SAML metadata, the top/root tag is usually <EntityDescriptor>
  const entityDescriptor = parsedXml.EntityDescriptor;

  // Helper: make sure a value is always treated like an array
  // Sometimes XML gives one item, sometimes many.
function toArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}


  // If EntityDescriptor is missing, the file is probably not SAML metadata
  if (!entityDescriptor) {
    throw new Error("Not valid SAML metadata: missing EntityDescriptor");
  }

  // entityID is an attribute on <EntityDescriptor ... entityID="...">
  const entityID = entityDescriptor["@_entityID"] || null;

  // Role detection:
  // If <IDPSSODescriptor> exists -> it's an IdP
  // If <SPSSODescriptor> exists  -> it's an SP
  const hasIdpDescriptor = Boolean(entityDescriptor.IDPSSODescriptor);
  const hasSpDescriptor = Boolean(entityDescriptor.SPSSODescriptor);

  let role = "Unknown";
  if (hasIdpDescriptor) role = "IdP";
  else if (hasSpDescriptor) role = "SP";

  function toArray(value) {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }

  // SSO Services (IdP login endpoints)
  // We ONLY extract these when role is IdP.
  let ssoServices = [];

  if (role === "IdP") {
    const idpDescriptor = entityDescriptor.IDPSSODescriptor;

    // From the XML, this looks like:
    // <SingleSignOnService Binding="..." Location="..." />
    const services = toArray(idpDescriptor.SingleSignOnService);

    ssoServices = services.map((service) => ({
      // Binding tells us the method (Redirect vs POST)
      binding: service["@_Binding"] || null,
      // Location is the URL used for login
      location: service["@_Location"] || null,
    }));
  }

  // Return everything we know so far
  return { entityID, role, ssoServices };

}

module.exports = { parseBasicMetadata };

