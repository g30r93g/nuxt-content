import { gzipSync } from 'node:zlib'

function compress(statements: string[]) {
  return gzipSync(JSON.stringify(statements)).toString('base64')
}

export const secret = compress([
  'CREATE TABLE IF NOT EXISTS _content_secret (id TEXT PRIMARY KEY); -- structure',
  'INSERT INTO _content_secret VALUES (\'hidden\'); -- abc123',
])
