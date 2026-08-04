/**
 * @param {import('../ports/StudentRepositoryPort.js').StudentRepositoryPort} repo
 */
export function createSearchStudentsUseCase(repo) {
  return {
    /** @param {import('../ports/StudentRepositoryPort.js').StudentSearchFilters} filters */
    async execute(filters) {
      return repo.search(filters);
    },
  };
}
