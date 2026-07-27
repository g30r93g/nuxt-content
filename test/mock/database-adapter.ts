export const prepareCalls: string[] = []

export default () => ({
  prepare: (sql: string) => {
    prepareCalls.push(sql)
    return {
      all: async () => [],
      get: async () => undefined,
      run: async () => ({}),
    }
  },
})
