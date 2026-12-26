import { RATES, SYSTEM } from "@/config/cloud";

export type Workload = {
  name: string; users: number; traffic: number[]; storageGb: number;
  dataOutGb: number; needsOsControl: boolean; campusData: boolean;
};
const ceil = Math.ceil;
const money = (n: number) => Math.round(n * 100) / 100;

export function validateWorkload(w: Workload) {
  const errors: string[] = [];
  if (!w.name?.trim()) errors.push("Scenario name is required.");
  if (!Number.isFinite(w.users) || w.users < 1 || w.users > 1000000) errors.push("Users must be between 1 and 1,000,000.");
  if (!Array.isArray(w.traffic) || w.traffic.length !== 24) errors.push("Traffic curve must contain exactly 24 hourly values.");
  if (w.traffic?.some(v => !Number.isFinite(v) || v < 0 || v > 1000000)) errors.push("Traffic values must be between 0 and 1,000,000 req/s.");
  if (w.storageGb < 0 || w.storageGb > 10000000) errors.push("Storage must be between 0 and 10,000,000 GB.");
  if (w.dataOutGb < 0 || w.dataOutGb > 10000000) errors.push("Data-out must be between 0 and 10,000,000 GB.");
  return errors;
}
function modelInstances(req: number, capacity: number) {
  return Math.max(SYSTEM.minimumInstances, ceil(req / (capacity * SYSTEM.targetUtilisation)));
}
export function estimate(w: Workload) {
  const errors = validateWorkload(w);
  if (errors.length) throw new Error(errors.join(" "));
  const avgTraffic = w.traffic.reduce((a,b)=>a+b,0)/24;
  const peakTraffic = Math.max(...w.traffic);
  const storage = w.storageGb * RATES.storagePerGb;
  const transfer = w.dataOutGb * RATES.transferPerGb;
  const vmOptions = Object.entries(RATES.vm).map(([key, vm]) => {
    const peakInstances = modelInstances(peakTraffic, vm.capacity);
    const onDemandCompute = peakInstances * vm.hourly * SYSTEM.hoursPerMonth;
    // Reserved capacity is committed for all 720 monthly hours; size it for peak demand.
    const reservedCompute = vm.hourly * (1-RATES.reservedDiscount) * SYSTEM.hoursPerMonth * peakInstances;
    return { key, label: vm.label, capacity: vm.capacity, peakInstances,
      onDemand: money(onDemandCompute + storage + transfer),
      reserved: money(reservedCompute + storage + transfer),
      onDemandCompute: money(onDemandCompute), reservedCompute: money(reservedCompute) };
  });
  const paasInstances = modelInstances(peakTraffic, RATES.paas.capacity);
  const paasCompute = paasInstances * RATES.paas.hourly * SYSTEM.hoursPerMonth;
  const saasCompute = w.users * RATES.saasPerUser;
  const onPremCompute = RATES.onPrem.purchase/RATES.onPrem.amortisationMonths + RATES.onPrem.upkeepMonthly;
  const options = [
    ...vmOptions.map(v=>({name:`${v.label} · On-demand`, model:"IaaS", compute:v.onDemandCompute, storage, transfer, total:v.onDemand})),
    ...vmOptions.map(v=>({name:`${v.label} · Reserved`, model:"IaaS Reserved", compute:v.reservedCompute, storage, transfer, total:v.reserved})),
    {name:"PaaS",model:"PaaS",compute:money(paasCompute),storage,transfer,total:money(paasCompute+storage+transfer)},
    {name:"SaaS",model:"SaaS",compute:money(saasCompute),storage,transfer,total:money(saasCompute+storage+transfer)},
    {name:"On-premise",model:"On-premise",compute:money(onPremCompute),storage,transfer,total:money(onPremCompute+storage+transfer)}
  ].sort((a,b)=>a.total-b.total);
  const serviceModel = w.needsOsControl ? "IaaS" : w.users > 500 ? "SaaS" : "PaaS";
  const deploymentModel = w.campusData ? "Private" : "Public";
  const serviceReason = w.needsOsControl ? "OS-level control is required, so infrastructure control is the best fit." :
    w.users > 500 ? "A large user base and standardised access make a subscription-style SaaS model suitable." :
    "The workload can use a managed application platform without managing the operating system.";
  const deploymentReason = w.campusData ? "The workload requires data to remain on campus, so a private deployment is recommended." :
    "No campus-only data constraint was selected, so a public cloud deployment is recommended.";
  const sim = simulate(w.traffic, RATES.vm.medium.capacity, RATES.vm.medium.hourly);
  const fixedPeakInstances = Math.max(...sim.required);
  const fixedHours = fixedPeakInstances * 24;
  const elasticHours = sim.actual.reduce((a,b)=>a+b,0);
  const wastePct = fixedHours ? money((fixedHours-elasticHours)/fixedHours*100) : 0;
  const fixedCost = fixedPeakInstances * RATES.vm.medium.hourly * 24;
  const elasticCost = elasticHours * RATES.vm.medium.hourly;
  const cloudIaasMonthly = options.find(o=>o.model==="IaaS")?.total || 0;
  const breakEvenMonth = cloudIaasMonthly > RATES.onPrem.upkeepMonthly
    ? ceil(RATES.onPrem.purchase / (cloudIaasMonthly - RATES.onPrem.upkeepMonthly))
    : null;
  const breakEvenChart = Array.from({length:36},(_,i)=>({
    month:i+1,
    onPremCumulative:RATES.onPrem.purchase + RATES.onPrem.upkeepMonthly*(i+1),
    cloudCumulative:cloudIaasMonthly*(i+1)
  }));
  return {
    workload:w, recommendation:{serviceModel,deploymentModel,serviceReason,deploymentReason},
    costs:{options, cheapest:options[0], storage:money(storage), transfer:money(transfer)},
    simulator:{...sim,fixedPeakInstances,wastePct, fixedDailyCost:money(fixedCost), elasticDailyCost:money(elasticCost),
      saved:money(Math.max(0,fixedCost-elasticCost)), savedPercent:fixedCost?money(Math.max(0,(fixedCost-elasticCost)/fixedCost*100)):0},
    breakEven:{onPremMonthly:money(onPremCompute),cloudMonthly:money(cloudIaasMonthly),month:breakEvenMonth,chart:breakEvenChart,
      explanation:breakEvenMonth ? `On-premise cumulative cash cost becomes lower around month ${breakEvenMonth}.` : "On-premise does not become cheaper than this cloud option within the modeled assumptions."}
  };
}
export function simulate(traffic:number[], capacity:number, hourlyRate:number) {
  const required = traffic.map(req=>modelInstances(req,capacity));
  const actual:number[] = [];
  const breaches:number[] = [];
  let serving: number = SYSTEM.minimumInstances;
  required.forEach((need,hour)=>{
    if (need > serving) {
      actual.push(serving);
      breaches.push(hour);
      serving = need; // scale-up becomes available next hour
    } else {
      serving = Math.max(need,SYSTEM.minimumInstances);
      actual.push(serving);
    }
  });
  return {required,actual,breaches,capacity,hourlyRate};
}
export function findMixedPlan(traffic:number[], storageGb=0, dataOutGb=0) {
  // Search base reserved count and on-demand peak coverage using medium VMs.
  const cap = RATES.vm.medium.capacity * SYSTEM.targetUtilisation;
  let best: {base:number; peak:number; monthly:number} = {base:1, peak:1, monthly:Infinity};
  const peakNeed = Math.max(1,ceil(Math.max(...traffic)/cap));
  for(let base=1;base<=peakNeed;base++){
    const reserved = base*RATES.vm.medium.hourly*(1-RATES.reservedDiscount)*SYSTEM.hoursPerMonth;
    const peakExtra = traffic.reduce((sum,req)=>sum+Math.max(0,ceil(req/cap)-base),0)*RATES.vm.medium.hourly;
    const total=reserved+peakExtra*30;
    if(total<best.monthly) best={base,peak:peakNeed-base,monthly:money(total)};
  }
  best.monthly = money(best.monthly + storageGb*RATES.storagePerGb + dataOutGb*RATES.transferPerGb);
  return best;
}
