# 3-Tier AWS Deployment

A simple AWS deployment I built to learn how 3-tier architecture works in practice.

---

## What is 3-Tier Architecture?

Think of it like a restaurant:

| Tier | Restaurant Analogy | AWS Service |
|---|---|---|
| **Presentation** | The dining area (what customers see) | EC2 (Frontend) |
| **Application** | The kitchen (where the magic happens) | EC2 (Backend) |
| **Data** | The pantry/fridge (stores everything) | PostgreSQL RDS + S3 |

Each tier has one job. They talk to each other but don't do each other's work.

---

## Architecture Diagram

![Architecture Diagram](arch.png)

---

## How It Works

```
Users
  |
  v
Route 53
  |
  v
EC2 Frontend --> EC2 Backend
                     |
              -------+-------
              |              |
           S3 Bucket    PostgreSQL
```

---

## Breaking It Down

### Tier 1 - Frontend
The EC2 instance that serves the website. Route 53 points your domain here. Its only job is to handle what the user sees and pass requests to the backend.

### Tier 2 - Backend
Another EC2 instance that handles all the logic — processing requests, talking to the database, running the app. Users never reach this directly.

### Tier 3 - Data
- **PostgreSQL RDS** — stores structured data like users and records
- **S3 Bucket** — stores files, images, and static assets

Only the backend talks to these. Nothing else.

---

## Security Groups

Each tier has a security group controlling what can reach it.

```
Internet  -->  Frontend EC2    open on port 80/443
Internet  -->  Backend EC2     blocked
Internet  -->  RDS             blocked
Backend   -->  RDS             open on port 5432
```

---

## Why 3 Tiers?

Running everything on one server works until it doesn't. Separating things means you can debug faster, scale individual parts, and reduce the blast radius when something breaks.

---

## Note

This uses AWS's default VPC so everything sits in a public subnet. That's fine for learning — the goal here was to understand how the pieces connect, not build a production system.

---

## What's Next

- [ ] Add a Load Balancer in front of the frontend
- [ ] Move RDS to a private subnet
- [ ] Add Auto Scaling
- [ ] Set up CloudWatch for monitoring
- [ ] Automate the whole thing with Terraform

---
