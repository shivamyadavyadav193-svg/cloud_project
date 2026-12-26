// All hackathon system parameters and fictional ABES Cloud prices live here.
export const SYSTEM = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerMonth: 720,
  daysPerMonth: 30
} as const;

export const RATES = {
  vm: {
    small: { label: "IaaS VM Small", hourly: 4, capacity: 100, vcpu: 2, ram: 4 },
    medium: { label: "IaaS VM Medium", hourly: 8, capacity: 200, vcpu: 4, ram: 8 },
    large: { label: "IaaS VM Large", hourly: 16, capacity: 400, vcpu: 8, ram: 16 }
  },
  reservedDiscount: 0.40,
  paas: { label: "PaaS app instance", hourly: 6, capacity: 150 },
  saasPerUser: 150,
  onPrem: { purchase: 240000, amortisationMonths: 36, upkeepMonthly: 3000, capacity: 400 },
  storagePerGb: 2,
  transferPerGb: 5
} as const;

export const TRAFFIC_TEMPLATES: Record<string, number[]> = {
  "College ERP": [12,10,8,7,6,8,18,35,55,70,78,82,75,68,72,80,76,60,45,35,28,22,18,14],
  "Food delivery": [8,6,5,5,7,12,20,28,35,32,28,30,38,48,42,35,40,58,82,95,88,65,35,16],
  "E-commerce": [10,8,7,6,8,12,18,25,35,42,50,58,55,52,60,68,75,82,90,85,72,55,32,18],
  "Steady API": Array(24).fill(35)
};
