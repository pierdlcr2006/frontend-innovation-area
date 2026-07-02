// Vista de estado MFA del usuario autenticado.
export type MfaStatus = {
  enabled: boolean;
  method: string | null;
  verifiedAt: string | null;
  required: boolean;
};

// Datos para iniciar la configuración TOTP (render del QR en el cliente).
export type MfaSetup = {
  secret: string;
  otpauthUri: string;
};

// Resultado de activar MFA o regenerar códigos: los códigos de recuperación
// sólo se muestran una vez.
export type MfaActivation = {
  recoveryCodes: string[];
};
