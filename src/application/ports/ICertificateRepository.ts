import type { CertificateView } from '@domain';

export interface ICertificateRepository {
  list(signal?: AbortSignal): Promise<CertificateView[]>;
  download(id: string): Promise<File>;
  downloadAll(): Promise<File>;
}
