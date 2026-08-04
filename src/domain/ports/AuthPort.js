/** @typedef {import('../entities/Session.js').SessionUser} SessionUser */

/**
 * @typedef {Object} AuthPort
 * @property {(userId: string, password: string) => Promise<{ redirect: string }>} login
 * @property {() => Promise<SessionUser|null>} getSession
 * @property {() => Promise<void>} logout
 */

export {};
