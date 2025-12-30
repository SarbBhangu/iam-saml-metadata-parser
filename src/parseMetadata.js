// src/parseMetadata.js
// Parse = convert XML text into a JavaScript object so we can read values.

const { XMLParser } = require("fast-xml-parser");

/**
 * parseBasicMetadata(xmlString)
 * CURRENT GOALS:
 * 1) Extract entityID
 * 2) Detect role: IdP vs SP
 * 3) If IdP, extract SSO login URLs (SingleSignOnService)
 * 4) Extract certificates (X509Certificate) for trust verification
 */
function parseBasicMetadata(xmlString) {
  const parser = new XMLParser({
    ignoreAttributes: false, // keep attributes like entityID="..."
    attributeNamePrefix: "@_", // attributes become keys like "@_entityID"
    removeNSPrefix: true, // removes prefixes like ds:
    trimValues: true,
  });

  const parsedXml = parser.parse(xmlString);

  const entityDescriptor = parsedXml.EntityDescriptor;
  if (!entityDescriptor) {
    throw new Error("Not valid SAML metadata: missing EntityDescriptor");
  }

  const entityID = entityDescriptor["@_entityID"] || null;

  const hasIdpDescriptor = Boolean(entityDescriptor.IDPSSODescriptor);
  const hasSpDescriptor = Boolean(entityDescriptor.SPSSODescriptor);

  let role = "Unknown";
  if (hasIdpDescriptor) role = "IdP";
  else if (hasSpDescriptor) role = "SP";

  // Helper: always treat things like arrays
  function toArray(value) {
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }

  // ------------- SSO Services (IdP) -------------
  let ssoServices = [];

  if (role === "IdP") {
    const idpDescriptor = entityDescriptor.IDPSSODescriptor;
    const services = toArray(idpDescriptor.SingleSignOnService);

    ssoServices = services.map((service) => ({
      binding: service["@_Binding"] || null,
      location: service["@_Location"] || null,
    }));
  }

  // ------------- ACS Services (SP) -------------
// ACS = where the IdP sends the SAML response after login.
// We ONLY extract these when role is SP.
let acsServices = [];

if (role === "SP") {
  const spDescriptor = entityDescriptor.SPSSODescriptor;

  // From the XML, this looks like:
  // <AssertionConsumerService Binding="..." Location="..." index="0" isDefault="true" />
  const services = toArray(spDescriptor.AssertionConsumerService);

  acsServices = services.map((service) => ({
    binding: service["@_Binding"] || null,
    location: service["@_Location"] || null,
    index: service["@_index"] || null,
    isDefault: service["@_isDefault"] || null,
  }));
}


  // ------------- Certificates (IdP or SP) -------------
  // Metadata can include one or more certificates.
  // The path usually looks like:
  // KeyDescriptor -> KeyInfo -> X509Data -> X509Certificate
  //
  // IMPORTANT:
  // We used removeNSPrefix: true, so ds:KeyInfo becomes KeyInfo in the JS object.

  function extractCertificatesFromDescriptor(descriptor) {
    if (!descriptor) return [];

    // KeyDescriptor can be one object or an array
    const keyDescriptors = toArray(descriptor.KeyDescriptor);

    // Collect cert strings (some may be missing)
    const certs = keyDescriptors
      .map((kd) => kd?.KeyInfo?.X509Data?.X509Certificate)
      .flat() // in case it’s an array
      .filter(Boolean) // remove null/undefined
      .map((cert) => String(cert).replace(/\s+/g, "")); // remove spaces/newlines

    return certs;
  }

  const idpCerts = extractCertificatesFromDescriptor(entityDescriptor.IDPSSODescriptor);
  const spCerts = extractCertificatesFromDescriptor(entityDescriptor.SPSSODescriptor);

  // Combine and remove duplicates (some metadata repeats the same cert)
  const certificates = Array.from(new Set([...idpCerts, ...spCerts]));

  return { entityID, role, ssoServices, acsServices, certificates };

}

module.exports = { parseBasicMetadata };


