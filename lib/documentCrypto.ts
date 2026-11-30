/**
 * Native Web Crypto (SHA-256 + ECDSA P-256) Document Signing,
 * Signature Verification, and Hash Integrity Comparison utilities
 * for the AfriEstate Document & KYC Vault.
 */

export interface VaultSigningKeyPairRecord {
  publicKeyJwk: JsonWebKey;
  privateKeyJwk: JsonWebKey;
  createdAt: number;
}

export interface DocumentSignatureMetadata {
  sha256Hash: string;
  fileSize: number;
  signatureHex: string;
  publicKeyJwk: JsonWebKey;
  signedAt: number;
  signedBy: string;
  signatureRef: string;
}

const VAULT_KEYS_PREFIX = 'afriestate_vault_ecdsa_keys_';

const bytesToHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const hexToBytes = (hex: string): Uint8Array => {
  const clean = hex.replace(/[^a-fA-F0-9]/g, '');
  const out = new Uint8Array(Math.floor(clean.length / 2));
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
};

export const computeSha256Hex = async (input: ArrayBuffer | Uint8Array | string): Promise<string> => {
  const bytes =
    typeof input === 'string'
      ? new TextEncoder().encode(input)
      : input instanceof Uint8Array
      ? input
      : new Uint8Array(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes as unknown as BufferSource);
  return bytesToHex(new Uint8Array(digest));
};

export const computeFileSha256 = async (file: File): Promise<string> => {
  const buffer = await file.arrayBuffer();
  return computeSha256Hex(buffer);
};

export const normalizeHexDigest = (raw: string): string =>
  (raw || '').trim().toLowerCase().replace(/^sha256[:\s-]*/i, '').replace(/\s+/g, '');

export const compareHashStrings = (expectedHex: string, candidateHex: string) => {
  const expected = normalizeHexDigest(expectedHex);
  const actual = normalizeHexDigest(candidateHex);
  const validFormat = /^[a-f0-9]{64}$/.test(actual);
  return {
    match: validFormat && expected.length === 64 && expected === actual,
    validFormat,
    expected,
    actual,
  };
};

export const compareFileHash = async (expectedHex: string, file: File) => {
  const actual = await computeFileSha256(file);
  return {
    ...compareHashStrings(expectedHex, actual),
    fileName: file.name,
    fileSize: file.size,
  };
};

export const getOrCreateVaultSigningKeys = async (
  username: string
): Promise<VaultSigningKeyPairRecord> => {
  const key = `${VAULT_KEYS_PREFIX}${username.toLowerCase().trim() || 'default'}`;
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as VaultSigningKeyPairRecord;
      if (parsed?.publicKeyJwk && parsed?.privateKeyJwk) {
        return parsed;
      }
    }
  } catch {
    // Regenerate keys if storage unavailable or corrupted
  }

  const pair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );

  const [publicKeyJwk, privateKeyJwk] = await Promise.all([
    crypto.subtle.exportKey('jwk', pair.publicKey),
    crypto.subtle.exportKey('jwk', pair.privateKey),
  ]);

  const record: VaultSigningKeyPairRecord = {
    publicKeyJwk,
    privateKeyJwk,
    createdAt: Date.now(),
  };

  try {
    localStorage.setItem(key, JSON.stringify(record));
  } catch {
    // Non-fatal if storage quota exceeded
  }

  return record;
};

export const buildSignatureCanonicalPayload = (params: {
  name: string;
  sha256Hash: string;
  signedBy: string;
  signedAt: number;
}): string => {
  return [
    'AFRIESTATE_VAULT_ECDSA_P256_V1',
    params.name.trim(),
    params.sha256Hash.toLowerCase(),
    params.signedBy.trim().toLowerCase(),
    String(params.signedAt),
  ].join('|');
};

export const signVaultDocument = async (params: {
  username: string;
  signerDisplayName: string;
  docName: string;
  file?: File;
  existingSha256Hash?: string;
  existingFileSize?: number;
}): Promise<DocumentSignatureMetadata> => {
  const sha256Hash = params.file
    ? await computeFileSha256(params.file)
    : params.existingSha256Hash || (await computeSha256Hex(`${params.docName}|${params.username}`));
  const fileSize = params.file ? params.file.size : params.existingFileSize || 0;
  const signedAt = Date.now();
  const signedBy = params.signerDisplayName.trim() || params.username;

  const { publicKeyJwk, privateKeyJwk } = await getOrCreateVaultSigningKeys(params.username);
  const privateKey = await crypto.subtle.importKey(
    'jwk',
    privateKeyJwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );

  const payload = buildSignatureCanonicalPayload({
    name: params.docName,
    sha256Hash,
    signedBy,
    signedAt,
  });

  const sigBuffer = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    new TextEncoder().encode(payload)
  );
  const signatureHex = bytesToHex(new Uint8Array(sigBuffer));
  const refHash = await computeSha256Hex(signatureHex);
  const signatureRef = `AE-SIG-${refHash.slice(0, 8).toUpperCase()}`;

  return {
    sha256Hash,
    fileSize,
    signatureHex,
    publicKeyJwk,
    signedAt,
    signedBy,
    signatureRef,
  };
};

export const verifyVaultDocumentSignature = async (params: {
  docName: string;
  sha256Hash?: string;
  signatureHex?: string;
  publicKeyJwk?: JsonWebKey;
  signedBy?: string;
  signedAt?: number;
  verifyAgainstFile?: File;
}): Promise<{
  valid: boolean;
  signatureValid: boolean;
  fileHashMatched?: boolean;
  computedFileHash?: string;
  reason: string;
}> => {
  if (!params.signatureHex || !params.publicKeyJwk || !params.sha256Hash || !params.signedAt || !params.signedBy) {
    return {
      valid: false,
      signatureValid: false,
      reason: 'Document does not have an ECDSA P-256 signature attached yet.',
    };
  }

  let fileHashMatched: boolean | undefined;
  let computedFileHash: string | undefined;
  if (params.verifyAgainstFile) {
    computedFileHash = await computeFileSha256(params.verifyAgainstFile);
    fileHashMatched = computedFileHash === params.sha256Hash.toLowerCase();
    if (!fileHashMatched) {
      return {
        valid: false,
        signatureValid: false,
        fileHashMatched: false,
        computedFileHash,
        reason: 'Uploaded file SHA-256 digest does not match the signed vault document hash.',
      };
    }
  }

  try {
    const publicKey = await crypto.subtle.importKey(
      'jwk',
      params.publicKeyJwk,
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['verify']
    );

    const payload = buildSignatureCanonicalPayload({
      name: params.docName,
      sha256Hash: params.sha256Hash,
      signedBy: params.signedBy,
      signedAt: params.signedAt,
    });

    const signatureValid = await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' },
      publicKey,
      hexToBytes(params.signatureHex) as unknown as BufferSource,
      new TextEncoder().encode(payload)
    );

    if (!signatureValid) {
      return {
        valid: false,
        signatureValid: false,
        fileHashMatched,
        computedFileHash,
        reason: 'ECDSA P-256 cryptographic signature check failed — metadata may have been altered.',
      };
    }

    return {
      valid: true,
      signatureValid: true,
      fileHashMatched,
      computedFileHash,
      reason: fileHashMatched
        ? 'File SHA-256 hash and ECDSA P-256 signature verified with zero tampering.'
        : 'ECDSA P-256 cryptographic signature verified against vault SHA-256 digest.',
    };
  } catch {
    return {
      valid: false,
      signatureValid: false,
      fileHashMatched,
      computedFileHash,
      reason: 'Unable to parse signature or public key JWK.',
    };
  }
};

const escapePdfText = (value: string): string =>
  value.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)').replace(/[^\x20-\x7E]/g, ' ');

/**
 * Generates a valid downloadable PDF-1.4 Cryptographic Signing Certificate
 * containing the document SHA-256 digest, ECDSA P-256 signature, and signer metadata.
 */
export const buildSignedPdfCertificateBlob = (params: {
  docName: string;
  sha256Hash: string;
  signatureHex: string;
  signedBy: string;
  signedAt: number;
  signatureRef: string;
}): Blob => {
  const lines = [
    'AfriEstate Document & KYC Vault - Signed PDF Certificate',
    `Certificate Ref: ${params.signatureRef}`,
    `Document Name: ${params.docName}`,
    `Signed By: ${params.signedBy}`,
    `Signed At (UTC): ${new Date(params.signedAt).toISOString()}`,
    `Algorithm: ECDSA P-256 with SHA-256`,
    `SHA-256 Digest (Part 1): ${params.sha256Hash.slice(0, 32)}`,
    `SHA-256 Digest (Part 2): ${params.sha256Hash.slice(32)}`,
    `Signature Hex (Part 1): ${params.signatureHex.slice(0, 48)}`,
    `Signature Hex (Part 2): ${params.signatureHex.slice(48, 96)}`,
    `Signature Hex (Part 3): ${params.signatureHex.slice(96)}`,
  ];

  const streamCommands = [
    'BT',
    '/F1 13 Tf',
    '48 760 Td',
    `(${escapePdfText(lines[0])}) Tj`,
    '/F1 10 Tf',
    ...lines.slice(1).map((line) => `0 -20 Td (${escapePdfText(line)}) Tj`),
    'ET',
  ].join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamCommands.length} >>\nstream\n${streamCommands}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return new Blob([pdf], { type: 'application/pdf' });
};
