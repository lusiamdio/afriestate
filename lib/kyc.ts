import { supabase } from './supabase';
import { logger } from './logger';
import { sanitizeText } from './security';
import type { KycVerification, User } from '../types';

const ALLOWED_KYC_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_KYC_FILE_BYTES = 10 * 1024 * 1024;

export interface CreateKycVerificationInput {
  documentType: string;
  idDocumentFile?: File | null;
  selfieFile?: File | null;
  idDocumentPath?: string;
  selfiePath?: string;
}

const mapKycRow = (row: any): KycVerification => ({
  id: row.id,
  userId: row.user_id,
  username: row.username,
  role: row.role,
  status: row.status,
  provider: row.provider,
  repositoryUrl: row.repository_url,
  faceMatchScore: row.face_match_score ?? undefined,
  livenessScore: row.liveness_score ?? undefined,
  providerReference: row.provider_reference ?? undefined,
  documentType: row.document_type ?? undefined,
  rejectionReason: row.rejection_reason ?? undefined,
  createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
  updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
});

export const uploadPrivateKycFile = async (
  userId: string,
  file: File,
  kind: 'id_document' | 'selfie',
): Promise<string> => {
  if (!userId) {
    throw new Error('Authentication required before uploading KYC documents.');
  }
  if (file.size > MAX_KYC_FILE_BYTES) {
    throw new Error('KYC document exceeds maximum allowed size (10 MB).');
  }
  if (file.type && !ALLOWED_KYC_MIME_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Unsupported KYC file format. Upload PDF, JPG, PNG, or WebP.');
  }

  const safeName = sanitizeText(file.name, 80).replace(/[^a-zA-Z0-9._-]/g, '_') || `${kind}.bin`;
  const storagePath = `${userId}/${kind}_${Date.now()}_${safeName}`;
  const { error: uploadError } = await supabase.storage
    .from('kyc-documents')
    .upload(storagePath, file, { upsert: true });

  if (uploadError) {
    throw new Error(uploadError.message || 'Unable to upload file to private KYC storage.');
  }
  return storagePath;
};

export const createKycVerification = async (
  user: Pick<User, 'id' | 'username' | 'role'>,
  input: CreateKycVerificationInput,
): Promise<KycVerification> => {
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  const authUserId = authData?.user?.id || user.id;
  if (authErr || !authUserId) {
    throw new Error('You must sign in before submitting KYC verification.');
  }

  let documentStoragePath = input.idDocumentPath;
  if (!documentStoragePath && input.idDocumentFile) {
    documentStoragePath = await uploadPrivateKycFile(authUserId, input.idDocumentFile, 'id_document');
  }

  let selfieStoragePath = input.selfiePath;
  if (!selfieStoragePath && input.selfieFile) {
    selfieStoragePath = await uploadPrivateKycFile(authUserId, input.selfieFile, 'selfie');
  }

  if (!documentStoragePath) {
    throw new Error('Identity document upload failed. Please re-upload and try again.');
  }

  // KYC approval status is strictly server-controlled (Pending Review -> admin/service decision).
  const { data, error } = await supabase.rpc('submit_kyc_verification', {
    p_document_type: sanitizeText(input.documentType, 160),
    p_document_storage_path: documentStoragePath,
    p_selfie_storage_path: selfieStoragePath || null,
  });

  if (error || !data) {
    logger.error('Unable to submit KYC verification via RPC.', error);
    throw new Error(error?.message || 'Unable to record KYC verification submission.');
  }

  return mapKycRow(data);
};

export const getKycVerificationForUser = async (username: string): Promise<KycVerification | null> => {
  const { data, error } = await supabase
    .from('kyc_verifications')
    .select('*')
    .eq('username', username)
    .maybeSingle();

  if (error) {
    logger.warn('Unable to load KYC verification status.', error);
    return null;
  }

  return data ? mapKycRow(data) : null;
};

export const isKycApproved = (verification?: KycVerification | null): boolean => verification?.status === 'Approved';

export const getKycProviderImplementationNotes = (): string[] => [
  'Documents and live selfies upload directly into the private kyc-documents storage bucket.',
  'Verification decisions and biometric scores are recorded server-side via security-definer RPCs.',
  'Status starts at Pending Review and cannot be elevated by the client browser.',
  'Approved KYC is enforced on listings and financial investor workflows.',
];
