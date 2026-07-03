# Release Guide — Independent Module Deployment

## Overview

With Re.Pack and Module Federation, you have two release paths:

1. **Store release** — update the native shell (rare, only when native code changes)
2. **OTA release** — update individual modules via CDN (frequent, no store review)

## Prerequisites

- Modules are configured as remote containers in Module Federation
- A CDN or hosting service is set up (S3 + CloudFront, Zephyr Cloud, etc.)
- The host app's `ScriptManager` resolver points to your CDN

## Release Flow

### Store Release (Shell Only)

Only needed when:
- Adding new native modules/SDKs
- Changing iOS/Android permissions or entitlements
- Updating React Native version
- Modifying the native shell (new native views, new pods/gradle deps)

```sh
# 1. Build the host app
npx react-native bundle --platform ios --entry-file index.js --dev false

# 2. Archive in Xcode / build APK in Android Studio
# 3. Submit to App Store / Play Store
# 4. Wait for review
```

### OTA Release (Modules — No Store Review)

This is the fast path. Use it for:
- Bug fixes in JavaScript
- New screens, UI changes, style updates
- Business logic changes
- New features using existing native modules

#### Step 1: Build the module container

```sh
# Build Home module for iOS
npx react-native bundle \
  --platform ios \
  --entry-file src/modules/home/index.js \
  --bundle-output ./build/homeTab.container.bundle \
  --dev false

# Build Home module for Android
npx react-native bundle \
  --platform android \
  --entry-file src/modules/home/index.js \
  --bundle-output ./build/homeTab.container.bundle \
  --dev false
```

#### Step 2: Upload to CDN

```sh
# Example with AWS S3
aws s3 cp ./build/homeTab.container.bundle \
  s3://your-bucket/miniapps/homeTab/v2.3.1/homeTab.container.bundle

# Optionally update the "latest" pointer
aws s3 cp ./build/homeTab.container.bundle \
  s3://your-bucket/miniapps/homeTab/latest/homeTab.container.bundle

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DIST_ID \
  --paths "/miniapps/homeTab/latest/*"
```

#### Step 3: Done

Next time users open the app, `ScriptManager` fetches the new bundle. No binary change, no store submission, no review wait.

## Version Strategy

### URL-based versioning

Each module version lives at its own path:
```
https://cdn.yourapp.com/miniapps/homeTab/v1.0.0/homeTab.container.bundle
https://cdn.yourapp.com/miniapps/homeTab/v1.1.0/homeTab.container.bundle
https://cdn.yourapp.com/miniapps/homeTab/v1.2.0/homeTab.container.bundle
```

### Version resolution via backend

The host app fetches which version to load from your API:

```js
const versions = await fetch('https://api.yourapp.com/miniapp-versions');
// Returns: { homeTab: "v1.2.0", exploreTab: "v1.8.0", settingsTab: "v3.0.0" }

ScriptManager.shared.addResolver(async (scriptId, caller) => {
  const resolveURL = Federated.createURLResolver({
    containers: {
      homeTab: `https://cdn.yourapp.com/miniapps/homeTab/${versions.homeTab}/[name][ext]`,
      exploreTab: `https://cdn.yourapp.com/miniapps/exploreTab/${versions.exploreTab}/[name][ext]`,
      settingsTab: `https://cdn.yourapp.com/miniapps/settingsTab/${versions.settingsTab}/[name][ext]`,
    },
  });
  const url = resolveURL(scriptId, caller);
  if (url) return { url };
});
```

This gives you:

| Capability | How |
|-----------|-----|
| **Instant rollback** | Change version in your API from `v1.2.0` back to `v1.1.0` |
| **Gradual rollout** | 10% of users get `v2.0.0`, 90% stay on `v1.2.0` |
| **A/B testing** | Segment A gets variant-a bundle, segment B gets variant-b |
| **Per-platform** | iOS gets `v2.1.0`, Android stays on `v2.0.0` |
| **Kill switch** | Point to a "maintenance" bundle if something breaks |

## Rollback Procedure

1. Identify the broken version (e.g., `v1.2.0` of homeTab)
2. Update your version API to return the previous version (`v1.1.0`)
3. Users get the old bundle on next app launch
4. No store submission needed

## CI/CD Integration

Example GitHub Actions workflow for module deployment:

```yaml
name: Deploy Module
on:
  push:
    paths: ['src/modules/home/**']

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci

      - name: Build module
        run: |
          npx react-native bundle \
            --platform ios \
            --entry-file src/modules/home/index.js \
            --bundle-output ./build/homeTab.container.bundle \
            --dev false

      - name: Upload to S3
        run: |
          aws s3 cp ./build/homeTab.container.bundle \
            s3://your-bucket/miniapps/homeTab/${{ github.sha }}/homeTab.container.bundle

      - name: Update version pointer
        run: |
          curl -X POST https://api.yourapp.com/miniapp-versions \
            -d '{"module": "homeTab", "version": "${{ github.sha }}"}'
```

## Deployment Options

| Option | Description | Best For |
|--------|-------------|----------|
| **S3 + CloudFront** | Upload bundles to S3, serve via CDN | Full control, cost-effective at scale |
| **Zephyr Cloud** | Managed platform with auto-resolution | Quick setup, built-in versioning/rollbacks |
| **Azure Blob + CDN** | Microsoft ecosystem equivalent | Azure-based teams |
| **Custom server** | Your own API returns bundle URLs | Maximum flexibility |

## Approximate Costs (2 Million Monthly Active Users)

### Self-Hosted: AWS S3 + CloudFront

Assumptions: 3 modules × ~2 MB bundle each, 2M users downloading updates ~2x/month.

| Component | Calculation | Monthly Cost |
|-----------|-------------|--------------|
| **S3 Storage** | ~50 MB (bundles + versions) | ~£1 |
| **CloudFront Data Transfer** | 2M users × 2 updates × 6 MB = ~24 TB | ~£1,600 (at £0.067/GB) |
| **CloudFront Requests** | ~4M HTTPS requests | ~£2 |
| **S3 GET Requests** | Minimal (CloudFront caches) | ~£1 |
| **Total (full bundles)** | | **~£1,600–£2,000/month** |

Cost reduction strategies:
- **CloudFront Flat-Rate Plan** — Business plan at ~£160/month includes 10 TB transfer
- **Patch/diff updates** — send only changed bytes (reduces transfer 90%+)
- **Cache aggressively** — long TTLs on versioned paths reduce origin hits
- **CloudFront Security Savings Bundle** — up to 30% discount with commitment

With patch updates (only diffs sent): **~£160–£320/month**.

### Stallion

For 2M MAUs, you need the **Enterprise+** plan (custom pricing):

| Plan | MAUs Included | Base Price | Notes |
|------|---------------|------------|-------|
| Free | 10,000 | £0/month | Not viable at this scale |
| Pro | 100,000 | £40–£50/month | Not enough MAUs |
| Enterprise | 1,000,000+ | £410–£515/month | May cover with overages |
| Enterprise+ | Unlimited | Custom pricing | **Recommended for 2M MAUs** |

Estimated cost for 2M MAUs: **~£800–£1,600/month** (custom quote required).

Includes: managed infrastructure, patch updates (98% smaller), dashboard, rollback, phased rollout — no CDN/S3 setup needed.

### Zephyr Cloud

Pricing not publicly listed — contact [Zephyr Cloud](https://zephyr-cloud.io) for a quote. Designed specifically for Re.Pack Module Federation.

### Cost Comparison Summary (2M MAUs/month)

| Solution | Estimated Cost | You Manage |
|----------|---------------|------------|
| **S3 + CloudFront (full bundles)** | £1,600–£2,000/mo | Infrastructure, versioning, rollbacks |
| **S3 + CloudFront (with patches)** | £160–£320/mo | Infrastructure, patch generation |
| **CloudFront Flat-Rate Business** | £160/mo (up to 10 TB) | Infrastructure, versioning |
| **Stallion Enterprise+** | ~£800–£1,600/mo | Nothing — fully managed |
| **Zephyr Cloud** | Custom quote | Nothing — fully managed |

> **Note**: These are estimates. For accurate pricing, use the [AWS Pricing Calculator](https://calculator.aws/) or contact [Stallion](https://stalliontech.io/contact) / [Zephyr Cloud](https://zephyr-cloud.io) directly.

## Checklist Before OTA Release

- [ ] Module builds without errors (`npx react-native bundle`)
- [ ] No new native dependencies added (would require store release)
- [ ] Tested on both iOS and Android
- [ ] Bundle size is reasonable (check with `--sourcemap-output` for analysis)
- [ ] Rollback plan identified (previous working version)
- [ ] Version tagged in your version management system
