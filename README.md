# Voxel

A shop window for 3D-printed figures, miniatures, frames, lamps and desk pieces, each finished by hand. Visitors browse and like pieces, then ask about one on WhatsApp, Instagram or by email. There is no cart and no online payment.

![Three printed pieces beside the words: Printed layer by layer. Finished by hand.](app/opengraph-image.jpg)

- **The shop:** a hero you can slice layer by layer, a shelf, an Explore page with search and filters, a page per piece with photos and a video, and a wishlist for signed-in visitors.
- **The admin panel (`/admin`):** add, edit, hide, reorder and delete pieces, upload photos and videos, organise them with categories, tags and search shortcuts, change the hero's photos, delete uploads nothing uses, manage who is an admin, and set the WhatsApp number, email address and Instagram name.

Built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript. Clerk handles sign-in, Neon Postgres (through Prisma) holds the products, Cloudinary holds the uploads.

