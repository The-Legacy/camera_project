import { net, protocol } from 'electron';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { LOCAL_FILE_SCHEME } from '../shared/localFileUrl';

/** Must run before app.whenReady(). */
export function registerLocalFileSchemeAsPrivileged(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: LOCAL_FILE_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
  ]);
}

/** Must run after app.whenReady(). Serves local files by absolute path, passed via a `p` query param. */
export function registerLocalFileProtocolHandler(): void {
  protocol.handle(LOCAL_FILE_SCHEME, (request) => {
    const url = new URL(request.url);
    const encodedPath = url.searchParams.get('p');
    if (!encodedPath) {
      return new Response('Missing path', { status: 400 });
    }
    const absolutePath = path.resolve(decodeURIComponent(encodedPath));
    return net.fetch(pathToFileURL(absolutePath).toString());
  });
}
