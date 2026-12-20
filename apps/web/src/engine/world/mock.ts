import type { RepositorySnapshot, SourceFile } from './types'

type Entry = [file: string, lines: number, symbols: string, imports: string]

const modules: Record<string, Entry[]> = {
  client: [
    ['App.tsx', 224, 'App useTheme mountApp', 'react Router.tsx'],
    ['Router.tsx', 108, 'Router resolveRoute', 'react Profile.tsx'],
    ['Profile.tsx', 162, 'Profile loadProfile onSubmit', 'react Avatar.tsx'],
    ['Avatar.tsx', 64, 'Avatar initials', 'react'],
    ['Search.tsx', 142, 'Search useResults', 'react useQuery.ts'],
    ['Toolbar.tsx', 101, 'Toolbar showTools', 'react Search.tsx'],
    ['Feed.tsx', 328, 'Feed FeedItem useFeed', 'react useQuery.ts'],
    ['useQuery.ts', 97, 'useQuery refetch', 'react http.ts'],
    ['http.ts', 134, 'HttpClient get post', 'fetch'],
  ],
  services: [
    ['gateway.ts', 270, 'Gateway listen handle', 'express router.ts'],
    ['router.ts', 141, 'createRouter matchPath', 'express auth.ts'],
    ['billing.ts', 186, 'Invoice charge refund', 'events.ts'],
    ['events.ts', 96, 'EventBus emit subscribe', 'node:events'],
    ['auth.ts', 318, 'AuthService signIn verifyToken signOut', 'session.ts users.ts'],
    ['session.ts', 168, 'Session startSession refresh', 'node:crypto'],
    ['users.ts', 248, 'UserService findUser updateUser', 'events.ts'],
    ['queue.ts', 230, 'Queue push pop', 'node:events'],
    ['worker.ts', 114, 'run consume retry', 'queue.ts'],
  ],
  data: [
    ['schema.ts', 258, 'Schema define validate', 'types.ts'],
    ['types.ts', 81, 'RecordKey encodeKey', 'node:buffer'],
    ['cache.ts', 180, 'Cache get set evict', 'types.ts'],
    ['store.ts', 280, 'Store query transaction', 'schema.ts cache.ts'],
    ['indexer.ts', 314, 'Indexer buildIndex lookup', 'store.ts'],
    ['migrate.ts', 112, 'migrate rollback', 'store.ts'],
    ['seed.js', 87, 'seed insertSample', 'schema.ts'],
    ['stream.ts', 140, 'openStream closeStream', 'node:stream'],
    ['backup.ts', 165, 'backup restore', 'stream.ts store.ts'],
  ],
  core: [
    ['engine.ts', 336, 'Engine initialize tick dispose', 'config.ts clock.ts'],
    ['clock.ts', 89, 'Clock start elapsed', 'node:timers'],
    ['config.ts', 126, 'Config loadConfig', 'paths.ts'],
    ['paths.ts', 98, 'joinPath resolvePath', 'node:path'],
    ['logger.ts', 184, 'Logger info warn', 'clock.ts'],
    ['plugin.ts', 209, 'Plugin register unregister', 'config.ts'],
    ['metrics.ts', 193, 'Counter increment reset', 'logger.ts'],
    ['format.js', 72, 'format formatTime', 'clock.ts'],
    ['scheduler.ts', 242, 'Scheduler schedule cancel', 'clock.ts'],
  ],
}

export const demo: RepositorySnapshot = {
  name: 'nexus-core',
  branch: 'main',
  files: Object.entries(modules).flatMap(([folder, entries]) =>
    entries.map(([name, lines, symbols, imports]): SourceFile => ({
      id: `file:src/${folder}/${name}`,
      path: `src/${folder}/${name}`,
      name,
      lines,
      language: name.endsWith('.js') ? 'JavaScript' : 'TypeScript',
      imports: imports.split(' '),
      symbols: symbols.split(' ').map(part => ({
        kind: !name.endsWith('tsx') && /^[A-Z]/.test(part) ? 'class' : 'function',
        name: part,
      })),
    }))),
}
