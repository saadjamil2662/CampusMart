# CampusMart

[Live marketplace](https://campusmart-bai6-046.vercel.app) · [Technical report](CampusMart-Report.pdf) · [Download narrated demo](https://github.com/saadjamil2662/CampusMart/raw/refs/heads/main/CampusMart-Walkthrough.mp4) · [Captions](CampusMart-Walkthrough.srt)

![The CampusMart storefront with Orbit and the featured catalogue](docs/storefront.png)

CampusMart is a student marketplace for reserving items online and collecting them on campus. The app uses Next.js App Router, TypeScript, PostgreSQL and Three.js. The public deployment uses synthetic course data.

## Try the 3D features

Drag Orbit on the homepage or use **Spin me**. Choose **Tech**, open the wireless headphones, then select **View in 3D**. Drag to inspect both sides or use the rotation buttons. Visitors without WebGL can still browse the illustrations and reserve items.

## Video guide

| Time | Demonstration |
| --- | --- |
| 00:00 | Orbit, motion controls and featured products |
| 00:52 | Interactive viewer, drag and keyboard rotation |
| 01:34 | Shops, search and price filters |
| 02:16 | Isolated buyer session, reservations and ownership checks |
| 03:19 | Vendor dashboard and order handling |
| 03:51 | Price changes and cache invalidation |
| 04:33 | Admin controls and static help |
| 05:04 | Two buyers competing for the last unit |

The first section is recorded on the live site. Account and inventory changes use an isolated local database. The walkthrough uses synthetic narration and includes on-screen captions.

## Run and review

See [setup, seed and tests](campusmart/README.md) and the [viva guide](campusmart/VIVA.md). Keep database credentials and demo passwords in local environment files. The [technical report](CampusMart-Report.pdf) discusses the implementation, local performance measurements, limitations and AI assistance.

**CSC337 · Advanced Web Technologies · BAI-6**

Saad Jamil · Fahad Irshad · Areeb Ishaq

