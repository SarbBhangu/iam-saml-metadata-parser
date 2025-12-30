# SAML Metadata Parser (CLI)

A beginner-friendly Node.js CLI tool that parses **SAML 2.0 metadata XML** and extracts the IAM details needed to configure and troubleshoot SSO.

This project reads **IdP** or **SP** metadata and outputs:
- A clean terminal summary
- A structured JSON file in `/output`

---

## Why this matters (IAM context)

In real IAM work (Okta / Azure AD / Ping / etc.), SAML metadata is used to establish trust between an **Identity Provider (IdP)** and a **Service Provider (SP)**.

Tools like **SailPoint** commonly participate in this workflow during **application onboarding and access governance**, where teams collect and validate SAML configuration details (entityID, SSO/ACS URLs, certificates) to connect enterprise apps and manage access properly.

This tool extracts the same key configuration values an IAM engineer looks for:
- **entityID** (unique identifier)
- **SSO endpoints** (IdP login URLs)
- **ACS endpoints** (SP callback URLs)
- **X.509 certificates** (trust verification)

---

## Features

- ✅ Detects metadata role: **IdP** or **SP**
- ✅ Extracts **entityID**
- ✅ Extracts **IdP SSO endpoints** (`SingleSignOnService`)
- ✅ Extracts **SP ACS endpoints** (`AssertionConsumerService`)
- ✅ Extracts **X.509 certificates** (`X509Certificate`)
- ✅ Saves parsed output as JSON in `/output`

---

## Project Structure

```text
saml-metadata-parser/
├── metadata/
│   ├── sample-idp-metadata.xml
│   └── sample-sp-metadata.xml
├── output/
│   └── (generated JSON files)
├── src/
│   ├── index.js
│   └── parseMetadata.js
├── package.json
└── README.md
```
## Installation

- npm install

## Usage (bash)

### Parse the default file (IdP sample)
- node src/index.js

### Parse a specific file using --file
- node src/index.js --file metadata/sample-idp-metadata.xml
- node src/index.js --file metadata/sample-sp-metadata.xml

### Optional: run via npm scripts
- npm run parse:idp
- npm run parse:sp

## Example Terminal Output

IdP Example
```text
Role:      IdP
EntityID:  https://idp.example.com/metadata

SSO Services:
  1. urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect -> https://idp.example.com/sso/redirect
  2. urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST -> https://idp.example.com/sso/post

Certificates found: 1
Saved JSON to: .../output/sample-idp-metadata.json
``` 

SP Example
```text
Role:      SP
EntityID:  https://sp.example.com/metadata

ACS Services:
  1. urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST -> https://sp.example.com/saml/acs (index=0, default=true)
  2. urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect -> https://sp.example.com/saml/acs/redirect (index=1, default=null)

Certificates found: 1
Saved JSON to: .../output/sample-sp-metadata.json
```
## JSON Output Format
```text
{
  "entityID": "https://idp.example.com/metadata",
  "role": "IdP",
  "ssoServices": [
    {
      "binding": "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect",
      "location": "https://idp.example.com/sso/redirect"
    }
  ],
  "acsServices": [],
  "certificates": [
    "MIIDdzCCAl+gAwIBAgIEbG9..."
  ]
}
```
## SAML metadata answers these IAM questions:

1. Who are you? → entityID
2. Are you IdP or SP? → IDPSSODescriptor / SPSSODescriptor
3. How do users log in? (IdP) → SingleSignOnService
4. Where does the SAML response go? (SP) → AssertionConsumerService (ACS)
5. How do I trust you? → X509Certificate
6. What protocol is used? → SAML 2.0




