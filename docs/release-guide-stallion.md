# Release Guide — OTA Updates with Stallion

## What is Stallion?

[Stallion](https://stalliontech.io) is an OTA (Over-The-Air) update platform for React Native apps — a modern CodePush alternative. It lets you push JavaScript bundle updates instantly to iOS and Android without going through app store review.

Key features:
- **Patch Updates** — sends only the diff (up to 98% smaller than full bundles)
- **Phased Rollout** — control what percentage of users get the update
- **Mandatory Updates** — force users to update before using the app
- **Dashboard** — monitor adoption, rollbacks, and release metrics
- **CI/CD Integration** — automate releases via CLI

## How It Works with Our Module Architecture

Each module in `src/modules/` can be updated independently via Stallion. When you push a new JS bundle, Stallion delivers it to users on next app launch — no store review needed.

```
Developer pushes code → Stallion CLI builds & uploads bundle → Stallion CDN
                                                                    ↓
User opens app → Stallion SDK checks for update → Downloads patch → App restarts with new code
```

## Setup

### Step 1: Install SDK and CLI

```sh
npm install react-native-stallion
npm install -g stallion-cli
cd ios && npx pod-install && cd ..
```

### Step 2: Native Configuration (Android)

In `android/app/src/main/java/.../MainApplication.kt`:

```kotlin
import com.stallion.Stallion

class MainApplication : Application(), ReactApplication {
  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList = PackageList(this).packages,
      jsBundleFilePath = Stallion.getJSBundleFile(applicationContext)
    )
  }
}
```

### Step 3: Native Configuration (iOS)

In `ios/antonioTest084/AppDelegate.swift`:

```swift
import react_native_stallion

override func bundleURL() -> URL? {
  #if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
  #else
    StallionModule.getBundleURL()
  #endif
}
```

### Step 4: Add Project Credentials

Get your **Project ID** and **App Token** from the [Stallion Console](https://console.stalliontech.io).

**iOS** — add to `Info.plist`:
```xml
<key>StallionProjectId</key>
<string>YOUR_PROJECT_ID</string>
<key>StallionAppToken</key>
<string>spb_YOUR_APP_TOKEN</string>
```

**Android** — add to `android/app/src/main/res/values/strings.xml`:
```xml
<string name="StallionProjectId">YOUR_PROJECT_ID</string>
<string name="StallionAppToken">spb_YOUR_APP_TOKEN</string>
```

### Step 5: Wrap App with Stallion HOC

In `App.tsx`:

```tsx
import { withStallion } from 'react-native-stallion';

function App() {
  // ... existing app code
}

export default withStallion(App);
```

## Releasing an Update

### 1. Publish the Bundle

```sh
stallion publish-bundle \
  --upload-path=my-org/my-project/production \
  --platform=ios \
  --release-note="Fix home screen layout bug"
```

This outputs a **bundle hash** (e.g., `6c8a45dcf5a3e983e389afada81449b2b326b2540758a55ca2227902a55f7e2a`).

### 2. Promote the Bundle (Release)

```sh
stallion release-bundle \
  --project-id=YOUR_PROJECT_ID \
  --hash=BUNDLE_HASH_FROM_STEP_1 \
  --app-version=1.0.0 \
  --release-note="Fix home screen layout bug" \
  --ci-token=YOUR_CI_TOKEN
```

### 3. Control Rollout

By default, a new release starts at 0% rollout. Update it:

```sh
# Gradual rollout — 10% of users first
stallion update-release \
  --project-id=YOUR_PROJECT_ID \
  --hash=BUNDLE_HASH \
  --rollout-percent=10 \
  --ci-token=YOUR_CI_TOKEN

# After validation, roll out to everyone
stallion update-release \
  --project-id=YOUR_PROJECT_ID \
  --hash=BUNDLE_HASH \
  --rollout-percent=100 \
  --is-mandatory=true \
  --ci-token=YOUR_CI_TOKEN
```

## Rollback

To rollback, simply promote the previous bundle hash again or set rollout to 0% on the broken release:

```sh
stallion update-release \
  --project-id=YOUR_PROJECT_ID \
  --hash=BROKEN_BUNDLE_HASH \
  --rollout-percent=0 \
  --ci-token=YOUR_CI_TOKEN
```

## CI/CD — GitHub Actions Example

```yaml
name: Stallion OTA Release

on:
  push:
    branches: [main]
    paths: ['src/modules/**']

jobs:
  release:
    runs-on: ubuntu-latest
    env:
      PROJECT_ID: ${{ secrets.STALLION_PROJECT_ID }}
      CI_TOKEN: ${{ secrets.STALLION_CI_TOKEN }}
      UPLOAD_PATH: my-org/my-project/production

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm install -g stallion-cli

      - name: Publish iOS Bundle
        id: publish
        run: |
          OUTPUT=$(stallion publish-bundle \
            --upload-path=$UPLOAD_PATH \
            --platform=ios \
            --release-note="${{ github.event.head_commit.message }}")
          HASH=$(echo "$OUTPUT" | grep -oE '[a-f0-9]{64}')
          echo "BUNDLE_HASH=$HASH" >> $GITHUB_ENV

      - name: Release Bundle
        run: |
          stallion release-bundle \
            --project-id=$PROJECT_ID \
            --hash=$BUNDLE_HASH \
            --app-version=1.0.0 \
            --release-note="${{ github.event.head_commit.message }}" \
            --ci-token=$CI_TOKEN

      - name: Rollout to 100%
        run: |
          stallion update-release \
            --project-id=$PROJECT_ID \
            --hash=$BUNDLE_HASH \
            --rollout-percent=100 \
            --is-mandatory=false \
            --ci-token=$CI_TOKEN
```

## What You CAN Update via Stallion (No Store Review)

- UI changes (screens, layouts, styles)
- Business logic (calculations, validation, API calls)
- Bug fixes in JavaScript code
- New features using existing native modules
- Redux slices, RTK Query endpoints
- Navigation flows within modules
- Text, images, and assets

## What You CANNOT Update (Requires Store Release)

- New native modules (camera, Bluetooth, new SDK)
- Changes to native shell (permissions, entitlements)
- New pods or gradle dependencies
- Changes to `MainApplication.kt` or `AppDelegate.swift`

## Stallion vs Module Federation

| Feature | Stallion | Module Federation |
|---------|----------|-------------------|
| **Granularity** | Entire JS bundle | Individual modules/tabs |
| **Setup complexity** | Low (SDK + CLI) | High (Rspack config per container) |
| **Independent team deploys** | No (single bundle) | Yes (each module separate) |
| **Patch updates** | Yes (diff-based) | No (full container) |
| **Rollout controls** | Built-in (%, mandatory) | Custom (your backend) |
| **Dashboard** | Included | Build your own |
| **Best for** | Single-team apps needing fast fixes | Multi-team apps with independent modules |

## Approximate Cost (2 Million MAUs/month)

| Plan | MAUs Included | Base Price |
|------|---------------|------------|
| Free | 10,000 | £0/month |
| Pro | 100,000 | £40–£50/month |
| Enterprise | 1,000,000+ | £410–£515/month |
| Enterprise+ | Unlimited | Custom pricing |

For **2M MAUs**, you need the **Enterprise+** plan. Estimated cost: **~£800–£1,600/month** (contact Stallion for exact quote).

What's included at this tier:
- Unlimited MAUs
- Custom bandwidth allocations
- Patch updates (delta — 98% smaller downloads)
- Dedicated account manager
- Priority support
- Custom SLA & uptime guarantees
- Dashboard with adoption metrics and rollback logs

### Compared to Self-Hosted (S3 + CloudFront)

| | Stallion Enterprise+ | S3 + CloudFront |
|---|---|---|
| **Cost** | ~£800–£1,600/mo | £160–£2,000/mo (depends on patch vs full) |
| **Setup effort** | 1 hour (SDK + CLI) | Days (infra, versioning, rollback logic) |
| **Maintenance** | Zero | Ongoing (monitoring, cache invalidation) |
| **Patch updates** | Built-in | Build your own |
| **Rollout controls** | Built-in UI | Build your own backend |
| **Rollback** | One click in dashboard | Manual CDN/API update |

> For exact pricing, contact [Stallion](https://stalliontech.io/contact) or use their [pricing calculator](https://stalliontech.io/pricing).

Both can be used together: Module Federation for architecture + Stallion for delivering the host bundle updates.
