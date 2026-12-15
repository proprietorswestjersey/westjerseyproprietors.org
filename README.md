# westjerseyproprietors.org

West Jersey Proprietors Website

## Editing the site

Council members edit the home page, the Council overview summaries and the
Resources links at [/admin/](https://westjerseyproprietors.org/admin/) with
[Sveltia CMS](https://sveltiacms.app/en/docs). Each saved change is a commit to
`main`. The pamphlet text in `src/content/west-jersey-proprietors-reconciled.md`
is not editable there.

Editors sign in with a username and password from
[Sveltia CMS Additions](https://sveltiacms.app/docs/additions), so they don't
need a GitHub account. To set it up once:

1. Deploy Sveltia CMS Additions to the Cloudflare account with the
   [setup guide](https://sveltiacms.app/docs/additions/setup), and let its
   wizard create the GitHub App for this repository.
2. Put the Worker's URL in `backend.base_url` in `public/admin/config.yml`.
3. Sign in at `/admin/` as the admin and add each council member under
   **Administration**.
