# Kubernetes Cluster Monitoring System

A custom monitoring system for local Kubernetes environments, developed as a Bachelor of Science thesis project at Piri Reis University.

## Overview

This project implements an integrated monitoring solution for Kubernetes clusters running on Minikube. It combines infrastructure-level and workload-level metrics under a single architecture, with two presentation layers: Grafana for technical operators and a custom Next.js web console for non-expert users.

## Features

- Dual visualization layers: Grafana (technical) + Custom Next.js console (Turkish, accessible)
- System Health Score card with trend badge (Iyilesme / Stabil / Kotulesme)
- Five custom PromQL alert rules:
  - YuksekCPUKullanimi (High CPU usage)
  - YuksekRAMKullanimi (High RAM usage)
  - PodCalismaDisinda (Failed/Unknown pods)
  - IzlemeHedefiKapali (Lost scrape targets)
  - PodSurekliYenidenBaslatiliyor (Frequent pod restarts)
- Turkish translation layer for kube-prometheus-stack system alerts
- Live demo button that triggers a stress pod for 45 seconds
- Box-plot visualization with five-number summary and plain-language interpretation

## Tech Stack

**Frontend:** Next.js 16.2.6, TypeScript, Tailwind CSS, Recharts, lucide-react

**Backend:** Next.js API routes

**Monitoring:** Prometheus, Alertmanager, Grafana, Node Exporter, kube-state-metrics, Metrics Server

**Environment:** Kubernetes (Minikube), Docker Desktop with WSL2, Windows 10

## Prerequisites

Before running this project, make sure you have the following installed:

| Tool | Download |
|------|----------|
| Node.js (18+) | https://nodejs.org |
| Docker Desktop | https://www.docker.com/products/docker-desktop |
| Minikube | https://minikube.sigs.k8s.io/docs/start/ |
| kubectl | https://kubernetes.io/docs/tasks/tools/ |
| Helm 3 | https://helm.sh/docs/intro/install/ |
| Git | https://git-scm.com/downloads |

On Windows, WSL2 must be enabled for Docker Desktop.

## Installation

### 1. Clone the repository

git clone https://github.com/omerkry/KubernetesMonitoringThesis.git
cd KubernetesMonitoringThesis

### 2. Start Minikube

minikube start

### 3. Install kube-prometheus-stack via Helm

helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm install prometheus prometheus-community/kube-prometheus-stack -n monitoring --create-namespace

### 4. Apply the custom alert rules

kubectl apply -f alert-rules.yaml

### 5. Deploy test nginx workload (optional)

kubectl apply -f nginx-deployment.yaml
kubectl apply -f nginx-service.yaml

### 6. Install web console dependencies

cd web-konsol
npm install

### 7. Run the development server

npm run dev

Open http://localhost:3000 in your browser.

## Port Forwarding

If the web console needs direct access to Prometheus, Alertmanager, or Grafana:

kubectl port-forward -n monitoring svc/prometheus-kube-prometheus-prometheus 9090:9090

kubectl port-forward -n monitoring svc/prometheus-kube-prometheus-alertmanager 9093:9093

kubectl port-forward -n monitoring svc/prometheus-grafana 3001:80

Grafana default credentials: admin / prom-operator

## Project Structure

bitirme-projesi/
- web-konsol/              Next.js web console application
- alert-rules.yaml         PrometheusRule manifest (5 custom rules)
- nginx-deployment.yaml    Test workload deployment
- nginx-service.yaml       Test workload service

## Architecture

The system follows a four-layer architecture:

1. Metric Sources: Node Exporter, kube-state-metrics, Metrics Server
2. Time-Series Storage: Prometheus
3. Alert Routing: Alertmanager (5 custom PromQL rules)
4. Visualization: Grafana + Custom Next.js console

Both visualization layers read from the same Prometheus instance.

## Thesis

This project was developed as part of a Bachelor of Science thesis titled:

**"Developing a System for Monitoring Device and Pod Performance in a Kubernetes Environment Using DevOps Principles"**

- Author: Omercan Karayemisoglu
- University: Piri Reis University
- Department: Information Systems Engineering
- Supervisor: Asst. Prof. Dr. Fusun ER
- Year: June 2026

## License

MIT License

## Acknowledgments

- Asst. Prof. Dr. Fusun ER for guidance throughout the project
- The Prometheus, Grafana, and Kubernetes communities for the open-source tools that made this work possible