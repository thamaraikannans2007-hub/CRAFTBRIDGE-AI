# Security policy

## Reporting a vulnerability

After this project is hosted on GitHub, report vulnerabilities through the repository's **Private vulnerability reporting** feature or a GitHub Security Advisory. Do not publish exploit details or credentials in an issue or pull request. No separate security contact address has been supplied for this project.

## Sensitive data

- Never commit `.env`, database URIs, Supabase service-role keys, Django `SECRET_KEY`, JWTs, provider API keys, or customer/artisan data.
- Keep Supabase service-role and AI provider keys exclusively in the backend deployment secret store. The frontend receives only public API URLs.
- Keep the Storage bucket private and verify RLS/object policies in Supabase before deployment.
- If a credential is exposed, revoke/rotate it with the provider, check access logs, and remove the exposure from repository history where feasible. Deleting a file alone does not revoke a leaked credential.
- Use supported dependency versions and review the CI npm/pip vulnerability scans.

This policy is source guidance, not evidence that a hosted repository, Supabase project, or deployment has been security-reviewed.
