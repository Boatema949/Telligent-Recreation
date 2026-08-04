/**
 * @param {import('../ports/AuthPort.js').AuthPort} auth
 */
export function createLoginUseCase(auth) {
  return {
    /**
     * @param {string} userId
     * @param {string} password
     */
    async execute(userId, password) {
      return auth.login(userId, password);
    },
  };
}
