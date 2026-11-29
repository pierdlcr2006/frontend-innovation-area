import type { ICertificateRepository } from '@application/ports/ICertificateRepository';
import type { CertificateView } from '@domain';
import { apiDownloadRequest, apiRequest } from '@infrastructure/api/httpClient';
import { getAccessToken } from './session';

const path = '/v1/me/certificates';

export class HttpCertificateRepository implements ICertificateRepository {
  list(signal?: AbortSignal) {
    return apiRequest<CertificateView[]>(path, { accessToken: getAccessToken(), signal });
  }

  download(id: string) {
    return apiDownloadRequest(`${path}/${encodeURIComponent(id)}/pdf`, { accessToken: getAccessToken() }, 'certificado.pdf');
  }

  downloadAll() {
    return apiDownloadRequest(`${path}/zip`, { accessToken: getAccessToken() }, 'certificados.zip');
  }
}
