# Deployment

- Environments: local, preview (each pull request), production (`main`).
- Release only when CI passes and the phase gate is met.
- Roll back by redeploying the last good build.
- Secrets live in host settings; list variable names in `.env.example`.
- Before ads or payments, check the hosting plan terms. Vercel's free Hobby plan is for non-commercial use.
