This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Xcode preview with Capacitor

This app uses Next.js server routes, server actions, and Supabase SSR, so the
Capacitor iOS project loads a running Next.js server instead of a static export.

Install dependencies, then start the dev server:

```bash
npm install
npm run dev:mobile
```

For the iOS Simulator on the same Mac, the default Capacitor server URL is
`http://localhost:3000`. For a physical device, set a LAN URL before syncing:

```bash
CAPACITOR_SERVER_URL=http://192.168.1.68:3000 npm run cap:sync
```

Create and open the Xcode project on macOS:

```bash
npm run cap:ios:add
npm run cap:sync
npm run cap:ios:open
```

iOS builds require macOS, Xcode, Xcode Command Line Tools, and CocoaPods.
After Xcode opens, choose a simulator or device and press Run.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
