export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
export const pctOff = (price, compare) => (compare && compare > price ? Math.round(((compare - price) / compare) * 100) : 0);
