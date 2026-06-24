// lib/biometric.ts
export function verifyBiometricSecret(req: Request): boolean {
  const secret = process.env.BIOMETRIC_SHARED_SECRET;
  if (!secret) return false;

  // Node's Request in route handlers supports headers.get
  const header = req.headers.get('x-biometric-secret');
  return !!header && header === secret;
}