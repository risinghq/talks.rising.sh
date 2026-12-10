# Deploy en la nube

A workshop on deploying Django to AWS with Docker, Terraform and nginx.

The slides are [`slides.mdx`](slides.mdx), in the format
[Add a talk](../../docs/add-a-talk.md#write-the-slides) describes. Images live
in [`img/`](img) and are imported at the top of the file.
[`talk-deck.tsx`](talk-deck.tsx) picks the `indigo` theme.

[`proyecto1/`](proyecto1) is the Django project the workshop deploys, with its
Dockerfile and Terraform. `mise //talks/deploy-django/proyecto1:image` builds
its image.
