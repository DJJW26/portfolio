---
title: Energy-Aware VM Placement
summary: In a 16-VM CloudSim simulation, power-aware placement used 48.6% less energy than the baseline with no migrations or SLA violations.
category: Cloud Simulation
role: VM allocation policy implementation and experiment design
stack:
  - Java
  - CloudSim 3.0.3
order: 3
featured: true
repository: https://github.com/DJJW26/CloudSim
art: cloudsim.webp
---

## What did placement alone save?

> **6.15 kWh less**
>
> In the simulation, energy use fell from 21.65 kWh with Round-Robin to 15.50 kWh with PABFD. That’s a 28.4% reduction with the same power model and no VM migrations.

The 48.6% figure compares PABFD with a baseline that charges every host at full power. To isolate placement, I compared two policies that both account for load. Round-Robin spreads the work across hosts. PABFD looks for the host that can take the next VM with the smallest increase in power.

## How I set up the comparison

I ran the same 16 virtual machines on 10 simulated hosts in CloudSim 3.0.3. I implemented Round-Robin and PABFD and used CloudSim’s reference implementations for the baseline and the migration experiment. [Experiment setup and implementation notes](https://github.com/DJJW26/CloudSim#what-this-actually-is)

## Results from the simulated scenario

| Policy | Energy | Saved vs. baseline | VM migrations | Overall SLA violation |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 30.14 kWh | 0% | 0 | 0.00% |
| Round-Robin | 21.65 kWh | 28.2% | 0 | 0.00% |
| PABFD | 15.50 kWh | 48.6% | 0 | 0.00% |
| MBFD | 12.76 kWh | 57.7% | 1,298 | 3.00% |

Allowing migrations saved another 2.74 kWh in this run. That came at a cost. MBFD moved virtual machines 1,298 times and recorded a 3% overall SLA violation rate. If the workload needs to stay put, I’d choose PABFD. [Simulation results and policy comparison](https://github.com/DJJW26/CloudSim#results-obtained-see-output_logs-for-full-console-output)
