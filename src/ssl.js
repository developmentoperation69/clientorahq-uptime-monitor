
import tls from 'node:tls';

export async function checkCertificate(hostname, options = {}) {
  const getCertificate = options.getCertificate || ((host) => {
    return new Promise((resolve, reject) => {
      const socket = tls.connect(
        {
          host,
          port: 443,
          servername: host,
          rejectUnauthorized: false,
          timeout: 10000
        },
        () => {
          const certificate = socket.getPeerCertificate();
          socket.end();

          if (!certificate || !certificate.valid_to) {
            reject(new Error('Certificate information unavailable'));
            return;
          }

          resolve(certificate);
        }
      );

      socket.on('error', reject);
      socket.on('timeout', () => {
        socket.destroy();
        reject(new Error('SSL connection timed out'));
      });
    });
  });

  const certificate = await getCertificate(hostname);
  const expiryTime = new Date(certificate.valid_to).getTime();

  if (!Number.isFinite(expiryTime)) {
    throw new Error(`Invalid certificate expiry date for ${hostname}`);
  }

  const daysRemaining = Math.ceil(
    (expiryTime - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return {
    hostname,
    expiryDate: certificate.valid_to,
    daysRemaining,
    warning: daysRemaining < 21
  };
}
