// Same rules as the API: low = strictly below the reorder level; out = nothing left
export const isOut = (p) => p.currentStock === 0;
export const isLow = (p) => p.currentStock < p.reorderLevel;
