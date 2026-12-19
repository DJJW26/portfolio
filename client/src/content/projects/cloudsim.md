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

## How much energy can placement save?

I compared four allocation policies in CloudSim 3.0.3 using a scaled scenario with 10 hosts and 16 VMs. I implemented the Round-Robin and PABFD placement policies and their experiment entry points. I reused CloudSim's reference scenario, baseline, and migration-enabled implementation for the comparison of the heuristics described by Beloglazov, Abawajy, and Buyya (2012). [Experiment setup and implementation notes](https://github.com/DJJW26/CloudSim#what-this-actually-is)

## What each policy changes

- **Baseline** uses first-fit placement and models hosts at maximum power regardless of load.
- **Round-Robin** cycles through hosts as it places VMs. Migration is disabled.
- **PABFD** chooses the host with the smallest estimated increase in power among the hosts that can fit the VM. Migration is disabled.
- **MBFD** uses CloudSim's static utilization threshold and minimum-migration-time selection policy to consolidate VMs during the run.

## Results from the simulated scenario

| Policy | Energy | Saved vs. baseline | VM migrations | Overall SLA violation |
| --- | ---: | ---: | ---: | ---: |
| Baseline | 30.14 kWh | 0% | 0 | 0.00% |
| Round-Robin | 21.65 kWh | 28.2% | 0 | 0.00% |
| PABFD | 15.50 kWh | 48.6% | 0 | 0.00% |
| MBFD | 12.76 kWh | 57.7% | 1,298 | 3.00% |

PABFD used less energy than Round-Robin in this run, with zero migrations and zero SLA violations under both policies. MBFD used the least energy, with 1,298 migrations and an overall SLA violation rate of 3%. The repository provides scripts to rerun the four experiments and console logs for the recorded results. [Recorded results](https://github.com/DJJW26/CloudSim#results-obtained-see-output_logs-for-full-console-output) · [Experiment logs](https://github.com/DJJW26/CloudSim/tree/main/output_logs)
