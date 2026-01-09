export function useActions() {
  return {
    actions: [],
    createAction: () => {},
    updateAction: () => {},
    deleteAction: () => {},
    toggleComplete: () => {},
    postponeAction: () => {},
    postponeToDate: () => {},
    sortByImpactDesc: (a: any[]) => a,
    sortByEnergyAsc: (a: any[]) => a,
  };
}
